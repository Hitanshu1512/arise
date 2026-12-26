import { db } from "@/lib/db";
import { getPeriodWindow, evaluateRequirement, resolveQuestWindow } from "@/services/questEngine";
import type { PrismaClient, ExerciseCategory, MuscleGroup } from "@prisma/client";

// The transaction client type from db.$transaction — using the Prisma
// namespace type would require the generated client; this matches the
// shape used throughout progressionService.
type TxClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">;

/**
 * Signals computed earlier in the same completion transaction —
 * STREAK_LENGTH and LEVEL_REACHED can't be read from the database (the
 * values aren't persisted yet at evaluation time), so they're passed in
 * directly rather than queried.
 */
export interface CompletionSignals {
  currentStreak: number;
  longestStreak: number;
  newLevel: number;
}

interface RequirementConfig {
  target: number;
  category?: string;
  muscleGroup?: string;
}

/**
 * The one place a requirementType is translated into "what's the current
 * value." Countable types run a scoped DB query; STREAK_LENGTH and
 * LEVEL_REACHED read directly from the in-flight signals. Adding a new
 * requirement type means adding one case here — no changes to quest or
 * achievement evaluation logic itself.
 */
async function getCurrentValue(
  tx: TxClient,
  userId: string,
  requirementType: string,
  config: RequirementConfig,
  signals: CompletionSignals,
  window: { start: Date; end: Date } | null, // null = lifetime (achievements)
  isAchievement: boolean
): Promise<number> {
  const completedAtFilter = window ? { gte: window.start, lt: window.end } : undefined;

  // "Qualifying" session = at least one completed set — same bar used for
  // streaks (Phase 5), applied consistently here too.
  const qualifyingSessionBase = {
    userId,
    status: "COMPLETED" as const,
    completedAt: completedAtFilter,
    exercises: { some: { sets: { some: { completed: true } } } },
  };

  switch (requirementType) {
    case "WORKOUT_COUNT":
      return tx.workoutSession.count({ where: qualifyingSessionBase });

    case "CATEGORY_WORKOUT_COUNT":
      return tx.workoutSession.count({
        where: {
          ...qualifyingSessionBase,
          exercises: {
            some: {
              exercise: { category: config.category as ExerciseCategory },
              sets: { some: { completed: true } },
            },
          },
        },
      });

    case "MUSCLE_GROUP_WORKOUT_COUNT":
      return tx.workoutSession.count({
        where: {
          ...qualifyingSessionBase,
          exercises: {
            some: {
              exercise: { primaryMuscleGroup: config.muscleGroup as MuscleGroup },
              sets: { some: { completed: true } },
            },
          },
        },
      });

    case "PR_COUNT": {
      // One PR-setting set writes up to four metric rows (max weight, reps,
      // volume, est. 1RM). Count distinct exercise-per-session instead, so a
      // single set isn't counted as four personal records.
      // Baselines (first-ever values) are the starting record, not an
      // improvement, so they never count toward PR quests/achievements.
      const distinctPRs = await tx.personalRecord.findMany({
        where: { userId, achievedAt: completedAtFilter, isBaseline: false },
        distinct: ["sessionId", "exerciseId"],
        select: { id: true },
      });
      return distinctPRs.length;
    }

    case "STREAK_LENGTH":
      // Achievements are permanent — "ever reached X streak" — so they use
      // the all-time max, which survives a later reset. Quests are about
      // the active window, so they use the current live streak.
      return isAchievement ? signals.longestStreak : signals.currentStreak;

    case "LEVEL_REACHED":
      return signals.newLevel;

    default:
      return 0;
  }
}

/** The quest instance (existing or to-be-created) covering `now` for a user,
 * following the no-overlap rule in questEngine.resolveQuestWindow. */
async function resolveQuestInstance(client: TxClient, userId: string, def: { id: string; period: "DAILY" | "WEEKLY" }, now: Date, timeZone: string) {
  const latest = await client.userQuest.findFirst({
    where: { userId, questDefinitionId: def.id },
    orderBy: { periodEnd: "desc" },
  });
  const { reuseLatest, window } = resolveQuestWindow(latest, getPeriodWindow(def.period, now, timeZone), now);
  return { existing: reuseLatest ? latest : null, window };
}

export interface CompletedQuestResult {
  key: string;
  name: string;
  xpReward: number;
}

/**
 * Evaluates every active quest for the user, creating a UserQuest row
 * lazily on first evaluation within the current period if none exists.
 * Only returns quests that were newly completed by THIS evaluation (not
 * ones already completed earlier) — that list drives both the XP award and
 * the "quest completed" UI moment.
 */
export async function evaluateQuests(
  tx: TxClient,
  userId: string,
  sessionId: string,
  signals: CompletionSignals,
  now: Date,
  timeZone: string
): Promise<{ completed: CompletedQuestResult[]; xpAwarded: number }> {
  const definitions = await tx.questDefinition.findMany({ where: { isActive: true } });
  const completed: CompletedQuestResult[] = [];
  let xpAwarded = 0;

  for (const def of definitions) {
    const config = def.requirementConfig as unknown as RequirementConfig;
    const { existing, window } = await resolveQuestInstance(tx, userId, def, now, timeZone);

    const userQuest = existing ?? await tx.userQuest.upsert({
      where: { userId_questDefinitionId_periodStart: { userId, questDefinitionId: def.id, periodStart: window.start } },
      create: {
        userId,
        questDefinitionId: def.id,
        periodStart: window.start,
        periodEnd: window.end,
        target: config.target,
        progress: 0,
        status: "IN_PROGRESS",
      },
      update: {},
    });

    if (userQuest.status === "COMPLETED") continue; // already done this period — idempotent, skip

    const currentValue = await getCurrentValue(tx, userId, def.requirementType, config, signals, window, false);
    const { progress, completed: isComplete } = evaluateRequirement(currentValue, userQuest.target);

    await tx.userQuest.update({
      where: { id: userQuest.id },
      data: {
        progress,
        status: isComplete ? "COMPLETED" : "IN_PROGRESS",
        completedAt: isComplete ? now : undefined,
        rewardGranted: isComplete ? true : undefined,
        triggeredBySessionId: isComplete ? sessionId : undefined,
      },
    });

    if (isComplete) {
      // XPTransaction's unique [source, sourceId] constraint (sourceId =
      // this UserQuest's id) is the hard idempotency backstop, on top of
      // the status check above.
      await tx.xPTransaction.create({
        data: { userId, amount: def.xpReward, source: "QUEST_COMPLETION", sourceId: userQuest.id, statGains: {} },
      });
      xpAwarded += def.xpReward;
      completed.push({ key: def.key, name: def.name, xpReward: def.xpReward });
    }
  }

  return { completed, xpAwarded };
}

export interface UnlockedAchievementResult {
  key: string;
  name: string;
  xpReward: number;
}

export async function evaluateAchievements(
  tx: TxClient,
  userId: string,
  sessionId: string,
  signals: CompletionSignals
): Promise<{ unlocked: UnlockedAchievementResult[]; xpAwarded: number }> {
  const definitions = await tx.achievementDefinition.findMany();
  const unlocked: UnlockedAchievementResult[] = [];
  let xpAwarded = 0;

  for (const def of definitions) {
    const existing = await tx.userAchievement.findUnique({
      where: { userId_achievementDefinitionId: { userId, achievementDefinitionId: def.id } },
    });

    if (existing?.unlockedAt) continue; // idempotent — already unlocked, never re-awarded

    const config = def.requirementConfig as unknown as RequirementConfig;
    const currentValue = await getCurrentValue(tx, userId, def.requirementType, config, signals, null, true);
    const { progress, completed: isComplete } = evaluateRequirement(currentValue, config.target);

    const userAchievement = await tx.userAchievement.upsert({
      where: { userId_achievementDefinitionId: { userId, achievementDefinitionId: def.id } },
      create: {
        userId,
        achievementDefinitionId: def.id,
        progress,
        unlockedAt: isComplete ? new Date() : null,
        rewardGranted: isComplete,
        triggeredBySessionId: isComplete ? sessionId : null,
      },
      update: {
        progress,
        unlockedAt: isComplete ? new Date() : undefined,
        rewardGranted: isComplete ? true : undefined,
        triggeredBySessionId: isComplete ? sessionId : undefined,
      },
    });

    if (isComplete) {
      await tx.xPTransaction.create({
        data: { userId, amount: def.xpReward, source: "ACHIEVEMENT_UNLOCK", sourceId: userAchievement.id, statGains: {} },
      });
      xpAwarded += def.xpReward;
      unlocked.push({ key: def.key, name: def.name, xpReward: def.xpReward });
    }
  }

  return { unlocked, xpAwarded };
}

// --- Read-side (for the /quests and /achievements pages) ---

export async function listQuestsForUser(userId: string, now: Date, timeZone: string) {
  // Daily quests first (today's checklist), then weekly; stable order within each.
  const definitions = await db.questDefinition.findMany({
    where: { isActive: true },
    orderBy: [{ period: "asc" }, { xpReward: "asc" }, { key: "asc" }],
  });

  return Promise.all(
    definitions.map(async (def) => {
      const { existing: userQuest, window } = await resolveQuestInstance(db, userId, def, now, timeZone);
      const config = def.requirementConfig as unknown as RequirementConfig;

      return {
        key: def.key,
        name: def.name,
        description: def.description,
        period: def.period,
        xpReward: def.xpReward,
        target: config.target,
        progress: userQuest?.progress ?? 0,
        status: userQuest?.status ?? "IN_PROGRESS",
        periodEnd: window.end,
        completedAt: userQuest?.completedAt ?? null,
      };
    })
  );
}

export async function listAchievementsForUser(userId: string) {
  const definitions = await db.achievementDefinition.findMany();
  const userAchievements = await db.userAchievement.findMany({ where: { userId } });
  const byDefId = new Map<string, (typeof userAchievements)[number]>(
    userAchievements.map((ua) => [ua.achievementDefinitionId, ua])
  );

  return definitions
    .map((def) => {
      const ua = byDefId.get(def.id);
      const config = def.requirementConfig as unknown as RequirementConfig;
      return {
        key: def.key,
        name: def.name,
        description: def.description,
        category: def.category,
        isHidden: def.isHidden,
        target: config.target,
        progress: ua?.progress ?? 0,
        unlockedAt: ua?.unlockedAt ?? null,
      };
    })
    .sort((a, b) => {
      if (!!a.unlockedAt !== !!b.unlockedAt) return a.unlockedAt ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
}

/** Quests/achievements that a specific session's completion triggered —
 * used to reconstruct the completion summary later (from history), not
 * just at the moment of completion. */
export async function getQuestsCompletedInSession(userId: string, sessionId: string) {
  const rows = await db.userQuest.findMany({
    where: { userId, triggeredBySessionId: sessionId },
    include: { questDefinition: true },
  });
  return rows.map((r) => ({ key: r.questDefinition.key, name: r.questDefinition.name, xpReward: r.questDefinition.xpReward }));
}

export async function getAchievementsUnlockedInSession(userId: string, sessionId: string) {
  const rows = await db.userAchievement.findMany({
    where: { userId, triggeredBySessionId: sessionId },
    include: { achievementDefinition: true },
  });
  return rows.map((r) => ({
    key: r.achievementDefinition.key,
    name: r.achievementDefinition.name,
    xpReward: r.achievementDefinition.xpReward,
  }));
}

// getDashboardGamificationSummary was removed — superseded by the fuller
// dashboard sections (Active Quests, Recent Achievements) built directly
// from listActiveQuestsForDashboard/listRecentUnlockedAchievements below.
// Keeping both would mean two places on the same page showing overlapping
// quest/achievement info, which is exactly the kind of redundancy this
// consolidation pass is meant to remove.

/** Most recently unlocked achievements — for the dashboard strip. */
export async function listRecentUnlockedAchievements(userId: string, limit: number) {
  const rows = await db.userAchievement.findMany({
    where: { userId, unlockedAt: { not: null } },
    include: { achievementDefinition: true },
    orderBy: { unlockedAt: "desc" },
    take: limit,
  });

  return rows.map((r) => ({
    key: r.achievementDefinition.key,
    name: r.achievementDefinition.name,
    unlockedAt: r.unlockedAt as Date,
  }));
}

/** Active (in-progress, not expired), closest-to-completion quests — for
 * the dashboard's compact quest section. */
export async function listActiveQuestsForDashboard(userId: string, now: Date, timeZone: string, limit: number) {
  const quests = await listQuestsForUser(userId, now, timeZone);
  return quests
    .filter((q) => q.status === "IN_PROGRESS" && now < q.periodEnd)
    .sort((a, b) => b.progress / b.target - a.progress / a.target)
    .slice(0, limit);
}

/** Dashboard quests: today's full daily checklist (done or not) plus the
 * two weekly quests closest to completion. */
export async function listDashboardQuests(userId: string, now: Date, timeZone: string, weeklyLimit = 2) {
  const quests = (await listQuestsForUser(userId, now, timeZone)).filter((q) => now < q.periodEnd);
  const daily = quests.filter((q) => q.period === "DAILY");
  const weekly = quests
    .filter((q) => q.period === "WEEKLY" && q.status === "IN_PROGRESS")
    .sort((a, b) => b.progress / b.target - a.progress / a.target)
    .slice(0, weeklyLimit);
  return { daily, weekly };
}
