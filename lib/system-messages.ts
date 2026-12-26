// Short in-app messages that give key moments a voice: the dashboard status
// line and the headline of a finished workout. Pure functions so the wording
// rules are unit-tested and the same state always shows the same line.
import { addDaysToKey } from "@/lib/datetime";

export interface SystemMessage {
  kicker: string;
  line: string;
}

export interface DashboardMessageInput {
  hasCompletedWorkout: boolean;
  streakCount: number;
  lastStreakDate: string | null; // local YYYY-MM-DD of the last workout day
  todayKey: string; // local YYYY-MM-DD now
}

export function dashboardMessage(input: DashboardMessageInput): SystemMessage {
  const { hasCompletedWorkout, streakCount, lastStreakDate, todayKey } = input;
  if (!hasCompletedWorkout || !lastStreakDate) {
    return { kicker: "First quest", line: "Finish one workout. Any workout counts." };
  }
  if (lastStreakDate === todayKey) {
    return { kicker: "Today: done", line: "Training logged. Recovery is part of the climb." };
  }
  if (lastStreakDate === addDaysToKey(todayKey, -1) && streakCount > 0) {
    return {
      kicker: "Streak on the line",
      line: `Train today to make it ${streakCount + 1} days in a row.`,
    };
  }
  return { kicker: "Fresh start", line: "Today's workout starts a new streak." };
}

export interface SummaryHeadlineInput {
  seed: string; // stable per session, picks the default line
  rankReachedName: string | null;
  leveledUp: boolean;
  newLevel: number;
  isFirstWorkout: boolean;
  streakCount: number | null; // null when the streak isn't known for this session
}

const DEFAULT_LINES = [
  "Another session banked.",
  "Every set moves the ring forward.",
  "Showing up was the hardest rep. Done.",
  "Stronger than the last time you were here.",
];

export function summaryHeadline(input: SummaryHeadlineInput): SystemMessage {
  if (input.rankReachedName) {
    return { kicker: "Rank up", line: `You've climbed to ${input.rankReachedName}.` };
  }
  if (input.isFirstWorkout) {
    return { kicker: "Quest log opened", line: "Your first workout is on the record. Everything builds from here." };
  }
  if (input.leveledUp) {
    return { kicker: "Level up", line: `Level ${input.newLevel} reached. The next one asks a little more.` };
  }
  if (input.streakCount != null && input.streakCount >= 3) {
    return { kicker: "Workout complete", line: `Day ${input.streakCount} in a row. Momentum is building.` };
  }
  return { kicker: "Workout complete", line: DEFAULT_LINES[hash(input.seed) % DEFAULT_LINES.length] ?? DEFAULT_LINES[0]! };
}

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}
