import { addDaysToKey } from "@/lib/datetime";
import { XP_CONFIG, STAT_CONFIG, difficultyMultiplier } from "@/config/progression";

// Pure calculation — no database access, no side effects. Kept separate
// from progressionService (which handles persistence/transactions) so the
// formula itself is easy to reason about and test in isolation, per the
// "keep game logic outside UI components" instruction — this goes further
// and keeps it outside the persistence layer too.

interface SetLike {
  completed: boolean;
  weight: number | null;
  reps: number | null;
}

interface SessionExerciseLike {
  exercise: { difficulty: number; statWeights: unknown };
  sets: SetLike[];
}

export interface ProgressionCalculation {
  xpEarned: number; // includes skillBonusXP
  statGains: Record<string, number>;
  skillBonusXP: number; // how much of xpEarned came from Skill Tree bonuses
}

function calculatePerSetXP(set: SetLike, difficulty: number): number {
  let xp: number = XP_CONFIG.BASE_XP_PER_SET;

  if (set.weight != null && set.reps != null && set.weight > 0 && set.reps > 0) {
    // Both logged — sqrt(volume) gives diminishing returns so doubling
    // weight or reps doesn't double XP (this is the primary defense
    // against "enter an absurd number" exploits, not the hard cap below).
    xp += XP_CONFIG.VOLUME_COEFFICIENT * Math.sqrt(set.weight * set.reps);
  } else if (set.reps != null && set.reps > 0) {
    // Bodyweight / no-weight-logged work still earns a real bonus, just a
    // smaller one — fair to cardio/bodyweight exercises, not just lifts.
    xp += XP_CONFIG.REP_ONLY_COEFFICIENT * Math.sqrt(set.reps);
  }
  // Neither weight nor reps logged (e.g. a duration-only cardio set): base
  // XP only — still rewards showing up and completing the set.

  xp *= difficultyMultiplier(difficulty);

  return Math.min(xp, XP_CONFIG.MAX_XP_PER_SET);
}

/**
 * Computes XP and stat gains for a completed session. Deterministic: the
 * same input always produces the same output, no randomness, no reliance
 * on anything outside the sets/exercises passed in.
 */
export function calculateProgression(
  sessionExercises: SessionExerciseLike[],
  statXpBonusPercent: Readonly<Record<string, number>> = {}
): ProgressionCalculation {
  type FlatSet = { set: SetLike; exercise: SessionExerciseLike["exercise"] };

  // Flatten in a stable order (exercise order, then set order) before
  // capping — deterministic regardless of which sets happen to be "best."
  const flatCompletedSets: FlatSet[] = [];
  for (const sessionExercise of sessionExercises) {
    for (const set of sessionExercise.sets) {
      if (set.completed) flatCompletedSets.push({ set, exercise: sessionExercise.exercise });
    }
  }

  const rewardedSets = flatCompletedSets.slice(0, XP_CONFIG.MAX_REWARDED_SETS_PER_SESSION);

  let rawXP = 0;
  let bonusXP = 0;
  const statGainFloats: Record<string, number> = {};

  for (const { set, exercise } of rewardedSets) {
    const setXP = calculatePerSetXP(set, exercise.difficulty);
    rawXP += setXP;

    const statWeights = (exercise.statWeights ?? {}) as Record<string, number>;
    // Skill bonus: each stat's bonus applies to its share of the set,
    // so a 75% strength lift gets 75% of the strength bonus.
    let bonusFraction = 0;
    for (const [statKey, weight] of Object.entries(statWeights)) {
      bonusFraction += weight * ((statXpBonusPercent[statKey] ?? 0) / 100);
    }
    bonusXP += setXP * bonusFraction;

    const statPool = STAT_CONFIG.STAT_POINTS_PER_SET * difficultyMultiplier(exercise.difficulty);
    for (const [statKey, weight] of Object.entries(statWeights)) {
      statGainFloats[statKey] = (statGainFloats[statKey] ?? 0) + statPool * weight;
    }
  }

  const sessionTotal = (extra: number) => {
    if (rewardedSets.length === 0) return 0;
    const xp = Math.max(XP_CONFIG.SESSION_COMPLETION_BONUS + rawXP + extra, XP_CONFIG.MIN_SESSION_XP);
    return Math.min(Math.round(xp), XP_CONFIG.MAX_SESSION_XP);
  };
  const sessionXP = sessionTotal(bonusXP);
  // Measured against the same session without bonuses, so the session cap
  // and rounding can never make the reported bonus larger than what landed.
  const skillBonusXP = sessionXP - sessionTotal(0);

  // Round once, at the end, per stat — not per set — so small fractional
  // contributions from minor stats aren't lost to premature rounding.
  const statGains: Record<string, number> = {};
  for (const [statKey, value] of Object.entries(statGainFloats)) {
    const rounded = Math.min(Math.round(value), STAT_CONFIG.MAX_STAT_GAIN_PER_SESSION);
    if (rounded > 0) statGains[statKey] = rounded;
  }

  return { xpEarned: sessionXP, statGains, skillBonusXP };
}

// --- Personal Record detection (Phase 5) ---
//
// Only the metrics SetEntry data actually supports: weight, reps, and
// values derivable from just those two (volume, estimated 1RM). A metric
// is only "applicable" to an exercise-in-session if the underlying data
// was actually logged — e.g. a bodyweight exercise with no weight entered
// simply doesn't produce a MAX_WEIGHT/MAX_VOLUME/ESTIMATED_1RM candidate,
// only MAX_REPS. This is per-instance, not per-exercise-category, so it
// adapts naturally to however a given set was actually logged.

export type PRMetricType = "MAX_WEIGHT" | "MAX_REPS" | "MAX_VOLUME" | "ESTIMATED_1RM";

export interface PRCandidate {
  exerciseId: string;
  metricType: PRMetricType;
  value: number;
  setEntryId: string;
}

interface SetWithId extends SetLike {
  id: string;
}

interface SessionExerciseForPR {
  exerciseId: string;
  sets: SetWithId[];
}

function estimated1RM(weight: number, reps: number): number {
  return weight * (1 + reps / 30);
}

/**
 * Best value per applicable metric, per exercise, within this session only
 * — comparison against the user's persisted historical best happens in
 * progressionService (needs a DB read), not here. This function stays pure:
 * "what's the best this session could offer," nothing more.
 */
export function calculatePRCandidates(sessionExercises: SessionExerciseForPR[]): PRCandidate[] {
  const candidates: PRCandidate[] = [];

  for (const { exerciseId, sets } of sessionExercises) {
    const completedSets = sets.filter((s) => s.completed);

    let bestWeight: { value: number; setEntryId: string } | null = null;
    let bestReps: { value: number; setEntryId: string } | null = null;
    let bestVolume: { value: number; setEntryId: string } | null = null;
    let best1RM: { value: number; setEntryId: string } | null = null;

    for (const set of completedSets) {
      if (set.weight != null && set.weight > 0) {
        if (!bestWeight || set.weight > bestWeight.value) bestWeight = { value: set.weight, setEntryId: set.id };
      }
      if (set.reps != null && set.reps > 0) {
        if (!bestReps || set.reps > bestReps.value) bestReps = { value: set.reps, setEntryId: set.id };
      }
      if (set.weight != null && set.weight > 0 && set.reps != null && set.reps > 0) {
        const volume = set.weight * set.reps;
        if (!bestVolume || volume > bestVolume.value) bestVolume = { value: volume, setEntryId: set.id };

        const oneRM = estimated1RM(set.weight, set.reps);
        if (!best1RM || oneRM > best1RM.value) best1RM = { value: oneRM, setEntryId: set.id };
      }
    }

    if (bestWeight) candidates.push({ exerciseId, metricType: "MAX_WEIGHT", ...bestWeight });
    if (bestReps) candidates.push({ exerciseId, metricType: "MAX_REPS", ...bestReps });
    if (bestVolume) candidates.push({ exerciseId, metricType: "MAX_VOLUME", ...bestVolume });
    if (best1RM) candidates.push({ exerciseId, metricType: "ESTIMATED_1RM", ...best1RM });
  }

  return candidates;
}

export type PRClassification = "BASELINE" | "IMPROVEMENT" | "NONE";

/**
 * How a session's best value for one metric relates to the user's existing
 * record. The first-ever value is a BASELINE: it is stored (it is the
 * user's current record) but it is not an improvement, so it doesn't count
 * toward PR quests or achievements. Only a strictly better value is an
 * IMPROVEMENT; equal or worse values create nothing.
 */
export function classifyPRCandidate(value: number, existingBest: number | null): PRClassification {
  if (existingBest === null) return "BASELINE";
  return value > existingBest ? "IMPROVEMENT" : "NONE";
}

// --- Streak calculation (Phase 5) ---
//
// A streak day is a local calendar date in the user's timezone, as a
// "YYYY-MM-DD" key (see lib/datetime.ts). Comparing keys is pure calendar
// math, so it isn't affected by DST or by the server's own timezone.

export interface StreakState {
  streakCount: number;
  longestStreak: number;
  lastStreakDate: string | null;
}

/**
 * Pure: given the previous streak state and the local date key of a
 * qualifying workout, returns the new state. Same-day repeats are a no-op
 * (returns the input unchanged) — this is what prevents multiple workouts
 * in one day from incrementing the streak more than once.
 */
export function calculateStreakUpdate(previous: StreakState, workoutDateKey: string): StreakState {
  if (previous.lastStreakDate === workoutDateKey) {
    // Already counted today — no change.
    return previous;
  }

  const isConsecutiveDay = previous.lastStreakDate === addDaysToKey(workoutDateKey, -1);
  const newStreakCount = isConsecutiveDay ? previous.streakCount + 1 : 1;

  return {
    streakCount: newStreakCount,
    longestStreak: Math.max(previous.longestStreak, newStreakCount),
    lastStreakDate: workoutDateKey,
  };
}

/**
 * The streak to show right now. The stored count only changes when a workout
 * is logged, so after a missed day it still holds the old run. A streak is
 * alive if the last workout day was today or yesterday (local); otherwise it
 * has ended and shows as 0. Display only: stored values are never changed.
 */
export function currentStreak(state: Pick<StreakState, "streakCount" | "lastStreakDate">, todayKey: string): number {
  const { streakCount, lastStreakDate } = state;
  if (!lastStreakDate) return 0;
  return lastStreakDate === todayKey || lastStreakDate === addDaysToKey(todayKey, -1) ? streakCount : 0;
}
