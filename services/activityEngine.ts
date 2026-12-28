import { kgToDisplay, unitLabel, type WeightUnit } from "@/lib/units";
// Pure rules for community activity: which events a finished workout
// produces, and which sharing switch controls each event type. No database
// access here, so these rules are unit-tested directly.
import { rankReached } from "@/components/ascension/rank";

export type ActivityTypeName =
  | "WORKOUT_COMPLETED"
  | "PERSONAL_RECORD"
  | "LEVEL_UP"
  | "RANK_UP"
  | "ACHIEVEMENT_UNLOCKED"
  | "QUEST_COMPLETED";

export type SharingSwitch = "shareWorkouts" | "sharePRs" | "shareLevelUps" | "shareAchievements";

/** Each event type is shown to others only while its owner's switch is on. */
export const SWITCH_FOR_TYPE: Record<ActivityTypeName, SharingSwitch> = {
  WORKOUT_COMPLETED: "shareWorkouts",
  PERSONAL_RECORD: "sharePRs",
  LEVEL_UP: "shareLevelUps",
  RANK_UP: "shareLevelUps",
  ACHIEVEMENT_UNLOCKED: "shareAchievements",
  QUEST_COMPLETED: "shareAchievements",
};

export interface CompletedWorkoutFacts {
  sessionId: string;
  workoutName: string;
  exerciseCount: number;
  setsCompleted: number;
  totalXpEarned: number;
  previousLevel: number;
  newLevel: number;
  personalRecords: Array<{ exerciseName: string; metricType: string; value: number; isBaseline: boolean }>;
  achievements: Array<{ name: string }>;
  quests: Array<{ name: string; period: string }>;
}

export interface NewActivityEvent {
  type: ActivityTypeName;
  sourceKey: string;
  payload: Record<string, unknown>;
}

/** The events one completed workout produces. One event per kind, so a big
 * session doesn't flood friends' feeds. Baseline records (a first-ever value)
 * and daily quests are left out: they'd fire on nearly every workout. */
export function buildActivityEvents(f: CompletedWorkoutFacts): NewActivityEvent[] {
  const events: NewActivityEvent[] = [
    {
      type: "WORKOUT_COMPLETED",
      sourceKey: `workout:${f.sessionId}`,
      payload: { workoutName: f.workoutName, exerciseCount: f.exerciseCount, setsCompleted: f.setsCompleted, xpEarned: f.totalXpEarned },
    },
  ];
  const records = f.personalRecords.filter((r) => !r.isBaseline);
  if (records.length > 0) {
    events.push({
      type: "PERSONAL_RECORD",
      sourceKey: `pr:${f.sessionId}`,
      payload: { records: records.map(({ exerciseName, metricType, value }) => ({ exerciseName, metricType, value })) },
    });
  }
  if (f.newLevel > f.previousLevel) {
    events.push({ type: "LEVEL_UP", sourceKey: `level:${f.sessionId}`, payload: { from: f.previousLevel, to: f.newLevel } });
  }
  const rank = rankReached(f.previousLevel, f.newLevel);
  if (rank) {
    events.push({ type: "RANK_UP", sourceKey: `rank:${f.sessionId}`, payload: { rank: rank.name, rankKey: rank.key } });
  }
  if (f.achievements.length > 0) {
    events.push({ type: "ACHIEVEMENT_UNLOCKED", sourceKey: `achievement:${f.sessionId}`, payload: { names: f.achievements.map((a) => a.name) } });
  }
  const weekly = f.quests.filter((q) => q.period !== "DAILY");
  if (weekly.length > 0) {
    events.push({ type: "QUEST_COMPLETED", sourceKey: `quest:${f.sessionId}`, payload: { names: weekly.map((q) => q.name) } });
  }
  return events;
}

const METRIC_LABEL: Record<string, string> = {
  MAX_WEIGHT: "heaviest set",
  MAX_REPS: "most reps",
  MAX_VOLUME: "most volume",
  ESTIMATED_1RM: "estimated max",
};

// 82.333… → 82.3; whole numbers stay whole.
function formatValue(v: number): string {
  return Number.isInteger(v) ? String(v) : (Math.round(v * 10) / 10).toString();
}

/** One plain-language line for a feed item. Weights (stored in kg) are shown
 * in the reader's unit. */
export function describeActivity(type: ActivityTypeName, payload: Record<string, unknown>, unit: WeightUnit = "KG"): string {
  switch (type) {
    case "WORKOUT_COMPLETED":
      return `Finished ${payload.workoutName} · ${payload.setsCompleted} set${payload.setsCompleted === 1 ? "" : "s"} · +${payload.xpEarned} XP`;
    case "PERSONAL_RECORD": {
      const records = (payload.records as Array<{ exerciseName: string; metricType: string; value: number }>) ?? [];
      const value = (r: { metricType: string; value: number }) =>
        r.metricType === "MAX_REPS" ? `${formatValue(r.value)} reps` : `${formatValue(kgToDisplay(r.value, unit))} ${unitLabel(unit)}`;
      const text = records.slice(0, 3).map((r) => `${r.exerciseName} ${METRIC_LABEL[r.metricType] ?? r.metricType} ${value(r)}`);
      return `New PR${records.length > 1 ? "s" : ""}: ${text.join(", ")}${records.length > 3 ? ` and ${records.length - 3} more` : ""}`;
    }
    case "LEVEL_UP":
      return `Reached level ${payload.to}`;
    case "RANK_UP":
      return `Climbed to ${payload.rank}`;
    case "ACHIEVEMENT_UNLOCKED":
      return `Unlocked ${(payload.names as string[]).join(", ")}`;
    case "QUEST_COMPLETED":
      return `Cleared ${(payload.names as string[]).join(", ")}`;
  }
}
