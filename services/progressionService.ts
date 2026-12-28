import { db } from "@/lib/db";
import { calculateLevelProgress, skillXpBonusPercent } from "@/config/progression";
import { getStatXpBonuses } from "@/services/skillEngine";
import { calculateProgression, calculatePRCandidates, calculateStreakUpdate, classifyPRCandidate } from "@/services/progressionEngine";
import { toLocalDateKey, DEFAULT_TIMEZONE } from "@/lib/datetime";
import { buildActivityEvents } from "@/services/activityEngine";
import {
  evaluateQuests,
  evaluateAchievements,
  getQuestsCompletedInSession,
  getAchievementsUnlockedInSession,
  type CompletedQuestResult,
  type UnlockedAchievementResult,
} from "@/services/gamificationService";

export interface NewPersonalRecord {
  exerciseId: string;
  exerciseName: string;
  metricType: string;
  value: number;
  previousValue: number | null;
  isBaseline: boolean; // first-ever value for this exercise+metric — recorded, but not an improvement
}

// Safety bound only — termination is guaranteed because every pass that
// continues must unlock at least one not-yet-unlocked achievement.
const MAX_ACHIEVEMENT_PASSES = 50;

export interface StreakInfo {
  current: number;
  longest: number;
}

export interface ProgressionResult {
  xpEarned: number; // workout XP only (includes skillBonusXP)
  skillBonusXP: number; // part of xpEarned that came from Skill Tree bonuses
  totalXpEarned: number; // workout + quest + achievement XP combined — what actually landed in lifetimeXP
  lifetimeXP: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  statGains: Record<string, number>;
  newStatValues: Record<string, number>;
  currentXP: number;
  xpToNextLevel: number;
  newPersonalRecords: NewPersonalRecord[];
  streak: StreakInfo | null; // null when viewing an older session — historical streaks aren't stored
  completedQuests: CompletedQuestResult[];
  unlockedAchievements: UnlockedAchievementResult[];
}

/**
 * The one entry point for completing a workout session and awarding
 * progression: XP, stats, personal records, streak, quests, and
 * achievements — all inside one DB transaction, matching the requested
 * flow order (XP/Stats -> PR Detection -> Streak Update -> Quest
 * Evaluation -> Achievement Evaluation -> Rewards -> Final Result).
 *
 * All XP sources from this single completion (the workout itself, any
 * quests it completed, any achievements it unlocked) are summed and
 * applied to CharacterProfile in ONE final write — there's no
 * intermediate state where "XP was awarded but level/streak wasn't
 * updated yet."
 *
 * Idempotency has two layers:
 *  1. The ACTIVE -> COMPLETED transition is guarded with an `updateMany`
 *     scoped to status=ACTIVE. If another request already completed this
 *     session, `count` is 0 and we know we lost the race — we return the
 *     already-persisted result instead of recomputing.
 *  2. XPTransaction has a `@@unique([source, sourceId])` constraint
 *     (PersonalRecord, UserQuest, and UserAchievement have their own
 *     equivalent unique constraints) as a hard backstop: even if two
 *     requests both pass the status guard, only one insert can succeed
 *     per row. The other is caught here and treated as "already
 *     processed."
 */
export async function completeSessionWithProgression(
  userId: string,
  sessionId: string
): Promise<ProgressionResult | null> {
  const session = await db.workoutSession.findUnique({
    where: { id: sessionId },
    include: { exercises: { include: { exercise: true, sets: true } } },
  });

  if (!session || session.userId !== userId) return null;

  if (session.status === "COMPLETED") {
    // Already processed (either by us just now in a retry, or a prior
    // request) — return the existing result rather than re-awarding.
    return getExistingProgressionResult(userId, sessionId);
  }

  if (session.status !== "ACTIVE") {
    // CANCELLED sessions can't be completed.
    return null;
  }

  const prCandidates = calculatePRCandidates(session.exercises);
  const exerciseNameById = new Map<string, string>(session.exercises.map((ex) => [ex.exerciseId, ex.exercise.name]));

  try {
    return await db.$transaction(async (tx) => {
      const now = new Date();

      const transitioned = await tx.workoutSession.updateMany({
        where: { id: sessionId, status: "ACTIVE" },
        data: { status: "COMPLETED", completedAt: now },
      });

      if (transitioned.count === 0) {
        // Lost a race with a concurrent completion request. The other
        // request's transaction owns the result — surface it instead of
        // throwing, so both callers get a consistent answer.
        const existing = await getExistingProgressionResult(userId, sessionId);
        if (existing) return existing;
        throw new Error("Session completion race could not be resolved");
      }

      const character = await tx.characterProfile.findUniqueOrThrow({
        where: { userId },
        include: { stats: { include: { stat: true } } },
      });

      // Skill bonuses are read inside the transaction so the XP matches the
      // skills held when the workout was completed.
      const unlockedSkills = await tx.userSkill.findMany({
        where: { userId },
        select: { skillNode: { select: { tier: true, tree: { select: { statKey: true } } } } },
      });
      const statXpBonuses = getStatXpBonuses(
        unlockedSkills.map((u) => ({ tier: u.skillNode.tier, statKey: u.skillNode.tree.statKey })),
        skillXpBonusPercent
      );
      const { xpEarned, statGains, skillBonusXP } = calculateProgression(session.exercises, statXpBonuses);

      const previousLevel = character.level;
      const owner = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { timezone: true } });
      const timeZone = owner.timezone || DEFAULT_TIMEZONE;

      // --- 1. XP / Stats (workout) ---
      await tx.xPTransaction.create({
        data: { userId, amount: xpEarned, source: "WORKOUT_COMPLETION", sourceId: sessionId, statGains, skillBonus: skillBonusXP },
      });

      const newStatValues: Record<string, number> = {};
      for (const characterStat of character.stats) {
        const gain = statGains[characterStat.stat.key] ?? 0;
        const newValue = characterStat.value + gain;
        newStatValues[characterStat.stat.key] = newValue;

        if (gain > 0) {
          await tx.characterStat.update({
            where: { characterProfileId_statId: { characterProfileId: character.id, statId: characterStat.statId } },
            data: { value: newValue },
          });
        }
      }

      // --- 2. Personal records ---
      // Append-only: only insert when a candidate strictly beats the
      // existing best (ties don't create duplicates). "Existing best" is
      // just the latest row for this (userId, exerciseId, metricType).
      const newPersonalRecords: NewPersonalRecord[] = [];
      for (const candidate of prCandidates) {
        const existingBest = await tx.personalRecord.findFirst({
          where: { userId, exerciseId: candidate.exerciseId, metricType: candidate.metricType },
          orderBy: { achievedAt: "desc" },
        });

        const classification = classifyPRCandidate(candidate.value, existingBest?.value ?? null);
        if (classification === "NONE") continue;
        const isBaseline = classification === "BASELINE";

        await tx.personalRecord.create({
          data: {
            userId,
            exerciseId: candidate.exerciseId,
            metricType: candidate.metricType,
            value: candidate.value,
            sessionId,
            setEntryId: candidate.setEntryId,
            isBaseline,
            achievedAt: now,
          },
        });

        newPersonalRecords.push({
          exerciseId: candidate.exerciseId,
          exerciseName: exerciseNameById.get(candidate.exerciseId) ?? "Exercise",
          metricType: candidate.metricType,
          value: candidate.value,
          previousValue: existingBest?.value ?? null,
          isBaseline,
        });
      }

      // --- 3. Streak ---
      // Only a qualifying workout (>=1 completed set, i.e. xpEarned > 0)
      // advances the streak. Same-day repeats and the day-gap logic are
      // handled by the pure calculateStreakUpdate function. Not persisted
      // yet — folded into the single final CharacterProfile write below.
      const streakUpdate =
        xpEarned > 0
          ? calculateStreakUpdate(
              { streakCount: character.streakCount, longestStreak: character.longestStreak, lastStreakDate: character.lastStreakDate },
              toLocalDateKey(now, timeZone)
            )
          : { streakCount: character.streakCount, longestStreak: character.longestStreak, lastStreakDate: character.lastStreakDate };

      // Level after workout XP — the starting point for quest evaluation.
      // Achievement evaluation below re-checks the level after every round
      // of bonus XP.
      const postWorkoutProgress = calculateLevelProgress(character.lifetimeXP + xpEarned);
      const signals = {
        currentStreak: streakUpdate.streakCount,
        longestStreak: streakUpdate.longestStreak,
        newLevel: postWorkoutProgress.level,
      };

      // --- 4. Quest evaluation ---
      const questResult = await evaluateQuests(tx, userId, sessionId, signals, now, timeZone);

      // --- 5. Achievement evaluation ---
      // Level achievements must see every XP gain from this completion,
      // including bonus XP from quests and from other achievements unlocked
      // in this same pass (e.g. "First Workout" XP pushing 4 -> 5 should
      // unlock "Level 5" now, not on the next workout). So: evaluate with the
      // current level, add whatever was unlocked, recompute the level, and
      // repeat until a pass unlocks nothing. Each achievement can unlock only
      // once (skipped when already unlocked + unique reward row), so the loop
      // always terminates — at most one pass per definition, plus a final
      // empty pass.
      const unlockedAchievements: UnlockedAchievementResult[] = [];
      let bonusXp = questResult.xpAwarded;
      for (let pass = 0; pass < MAX_ACHIEVEMENT_PASSES; pass++) {
        const level = calculateLevelProgress(character.lifetimeXP + xpEarned + bonusXp).level;
        const result = await evaluateAchievements(tx, userId, sessionId, { ...signals, newLevel: level });
        if (result.unlocked.length === 0) break;
        unlockedAchievements.push(...result.unlocked);
        bonusXp += result.xpAwarded;
      }

      // --- 6. Combine every XP source from this completion into ONE final write ---
      const totalXpEarned = xpEarned + bonusXp;
      const finalProgress = calculateLevelProgress(character.lifetimeXP + totalXpEarned);

      await tx.characterProfile.update({
        where: { userId },
        data: {
          lifetimeXP: finalProgress.lifetimeXP,
          level: finalProgress.level,
          currentXP: finalProgress.currentXP,
          streakCount: streakUpdate.streakCount,
          longestStreak: streakUpdate.longestStreak,
          lastStreakDate: streakUpdate.lastStreakDate,
        },
      });

      // --- 7. Community: record shareable moments (same transaction, idempotent
      // by sourceKey). Who may see them is decided when a feed is read.
      const questPeriods = await tx.questDefinition.findMany({
        where: { key: { in: questResult.completed.map((q) => q.key) } },
        select: { key: true, period: true },
      });
      const periodByKey = new Map(questPeriods.map((q) => [q.key, q.period as string]));
      const activity = buildActivityEvents({
        sessionId,
        workoutName: session.workoutName,
        exerciseCount: session.exercises.length,
        setsCompleted: session.exercises.reduce((n, ex) => n + ex.sets.filter((st) => st.completed).length, 0),
        totalXpEarned,
        previousLevel,
        newLevel: finalProgress.level,
        personalRecords: newPersonalRecords,
        achievements: unlockedAchievements,
        quests: questResult.completed.map((q) => ({ name: q.name, period: periodByKey.get(q.key) ?? "WEEKLY" })),
      });
      await tx.activityEvent.createMany({
        data: activity.map((e) => ({ userId, type: e.type, sourceKey: e.sourceKey, payload: e.payload as object, createdAt: now })),
        skipDuplicates: true,
      });

      return {
        xpEarned,
        skillBonusXP,
        totalXpEarned,
        lifetimeXP: finalProgress.lifetimeXP,
        previousLevel,
        newLevel: finalProgress.level,
        leveledUp: finalProgress.level > previousLevel,
        statGains,
        newStatValues,
        currentXP: finalProgress.currentXP,
        xpToNextLevel: finalProgress.xpToNextLevel,
        newPersonalRecords,
        streak: { current: streakUpdate.streakCount, longest: streakUpdate.longestStreak },
        completedQuests: questResult.completed,
        unlockedAchievements,
      };
    });
  } catch (err) {
    // P2002 = unique constraint violation on any of the idempotency-guarding
    // unique indexes (XPTransaction, PersonalRecord, UserQuest,
    // UserAchievement) — a genuine concurrent-duplicate edge case that
    // slipped past the status guard above. Treat it the same way: surface
    // the result that actually got persisted.
    const isUniqueConstraintError =
      typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002";
    if (isUniqueConstraintError) {
      const existing = await getExistingProgressionResult(userId, sessionId);
      if (existing) return existing;
    }
    throw err;
  }
}

/** Reconstructs a ProgressionResult from already-persisted data — used both
 * for the idempotent-retry path and for viewing a past session's rewards
 * later (e.g. from workout history). */
export async function getExistingProgressionResult(userId: string, sessionId: string): Promise<ProgressionResult | null> {
  const transaction = await db.xPTransaction.findUnique({
    where: { source_sourceId: { source: "WORKOUT_COMPLETION", sourceId: sessionId } },
  });
  if (!transaction || transaction.userId !== userId) return null;

  const character = await db.characterProfile.findUniqueOrThrow({
    where: { userId },
    include: { stats: { include: { stat: true } } },
  });

  const statGains = transaction.statGains as Record<string, number>;
  const newStatValues: Record<string, number> = {};
  for (const characterStat of character.stats) {
    newStatValues[characterStat.stat.key] = characterStat.value;
  }

  const prRecords = await db.personalRecord.findMany({
    where: { sessionId },
    include: { exercise: true },
  });
  const newPersonalRecords: NewPersonalRecord[] = await Promise.all(
    prRecords.map(async (pr) => {
      const previous = await db.personalRecord.findFirst({
        where: { userId, exerciseId: pr.exerciseId, metricType: pr.metricType, achievedAt: { lt: pr.achievedAt } },
        orderBy: { achievedAt: "desc" },
      });
      return {
        exerciseId: pr.exerciseId,
        exerciseName: pr.exercise.name,
        metricType: pr.metricType,
        value: pr.value,
        previousValue: previous?.value ?? null,
        isBaseline: pr.isBaseline,
      };
    })
  );

  const completedQuests = await getQuestsCompletedInSession(userId, sessionId);
  const unlockedAchievements = await getAchievementsUnlockedInSession(userId, sessionId);
  const totalXpEarned =
    transaction.amount +
    completedQuests.reduce((sum, q) => sum + q.xpReward, 0) +
    unlockedAchievements.reduce((sum, a) => sum + a.xpReward, 0);

  // Level before/after this session is reconstructed from the XP ledger,
  // which every XP award goes through: "before" is everything awarded prior
  // to this session's workout transaction, "after" adds what this session
  // earned (workout + its quests + its achievements). This is what the
  // summary page renders right after completion, so it must reflect the
  // level-up — previously it always reported leveledUp: false.
  const prior = await db.xPTransaction.aggregate({
    _sum: { amount: true },
    where: { userId, createdAt: { lt: transaction.createdAt } },
  });
  const xpBefore = prior._sum.amount ?? 0;
  const before = calculateLevelProgress(xpBefore);
  const after = calculateLevelProgress(xpBefore + totalXpEarned);

  // Historical streak values aren't stored, so the streak is only reported
  // for the most recent completed session (where "current" is still true).
  const laterWorkout = await db.xPTransaction.findFirst({
    where: { userId, source: "WORKOUT_COMPLETION", createdAt: { gt: transaction.createdAt } },
    select: { id: true },
  });

  return {
    xpEarned: transaction.amount,
    skillBonusXP: transaction.skillBonus,
    totalXpEarned,
    lifetimeXP: after.lifetimeXP,
    previousLevel: before.level,
    newLevel: after.level,
    leveledUp: after.level > before.level,
    statGains,
    newStatValues,
    currentXP: after.currentXP,
    xpToNextLevel: after.xpToNextLevel,
    newPersonalRecords,
    streak: laterWorkout ? null : { current: character.streakCount, longest: character.longestStreak },
    completedQuests,
    unlockedAchievements,
  };
}

/** Batched XP-per-session lookup (workout XP only, not quest/achievement
 * bonuses) — used by the history list so each row can show what it earned
 * without an N+1 query per session. */
export async function getWorkoutXPForSessions(userId: string, sessionIds: string[]): Promise<Map<string, number>> {
  if (sessionIds.length === 0) return new Map();

  const transactions = await db.xPTransaction.findMany({
    where: { userId, source: "WORKOUT_COMPLETION", sourceId: { in: sessionIds } },
  });

  return new Map(transactions.map((t) => [t.sourceId, t.amount]));
}
