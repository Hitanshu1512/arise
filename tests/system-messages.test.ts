import { test } from "node:test";
import assert from "node:assert/strict";
import { getRankForLevel, getNextRank, rankReached } from "@/components/ascension/rank";
import { dashboardMessage, summaryHeadline } from "@/lib/system-messages";

test("next rank and levels to go", () => {
  assert.deepEqual(getNextRank(1)?.rank.key, "D");
  assert.equal(getNextRank(1)?.levelsToGo, 9);
  assert.equal(getNextRank(9)?.levelsToGo, 1);
  assert.equal(getNextRank(10)?.rank.key, "C");
  assert.equal(getNextRank(74)?.rank.key, "S");
  assert.equal(getNextRank(75), null);
  assert.equal(getNextRank(100), null);
});

test("rank reached only when the rank changes upward", () => {
  assert.equal(rankReached(8, 9), null);
  assert.equal(rankReached(9, 10)?.key, "D");
  assert.equal(rankReached(8, 21)?.key, "C"); // skipping a rank reports the new one
  assert.equal(rankReached(10, 10), null);
  assert.equal(rankReached(12, 9), null);
  assert.equal(getRankForLevel(75).key, "S");
});

const today = "2026-12-26";
test("dashboard message by streak state", () => {
  assert.equal(dashboardMessage({ hasCompletedWorkout: false, streakCount: 0, lastStreakDate: null, todayKey: today }).kicker, "First quest");
  assert.equal(dashboardMessage({ hasCompletedWorkout: true, streakCount: 3, lastStreakDate: today, todayKey: today }).kicker, "Today: done");
  const onTheLine = dashboardMessage({ hasCompletedWorkout: true, streakCount: 3, lastStreakDate: "2026-12-25", todayKey: today });
  assert.equal(onTheLine.kicker, "Streak on the line");
  assert.match(onTheLine.line, /4 days in a row/);
  assert.equal(dashboardMessage({ hasCompletedWorkout: true, streakCount: 3, lastStreakDate: "2026-12-20", todayKey: today }).kicker, "Fresh start");
  // month boundary
  assert.equal(dashboardMessage({ hasCompletedWorkout: true, streakCount: 1, lastStreakDate: "2026-12-31", todayKey: "2027-01-01" }).kicker, "Streak on the line");
});

test("summary headline priority: rank > first > level > streak > default", () => {
  const base = { seed: "x", rankReachedName: null, leveledUp: false, newLevel: 2, isFirstWorkout: false, streakCount: null };
  assert.equal(summaryHeadline({ ...base, rankReachedName: "D-Rank", leveledUp: true, isFirstWorkout: true }).kicker, "Rank up");
  assert.equal(summaryHeadline({ ...base, leveledUp: true, isFirstWorkout: true }).kicker, "Quest log opened");
  assert.match(summaryHeadline({ ...base, leveledUp: true, newLevel: 7 }).line, /Level 7/);
  assert.match(summaryHeadline({ ...base, streakCount: 5 }).line, /Day 5 in a row/);
  const a = summaryHeadline({ ...base, seed: "Push|2026-12-26T10:00:00Z" });
  assert.equal(a.kicker, "Workout complete");
  assert.deepEqual(a, summaryHeadline({ ...base, seed: "Push|2026-12-26T10:00:00Z" })); // stable
});

import { currentStreak } from "@/services/progressionEngine";
test("current streak: alive today or yesterday, ended after a missed day", () => {
  assert.equal(currentStreak({ streakCount: 5, lastStreakDate: "2026-12-26" }, "2026-12-26"), 5);
  assert.equal(currentStreak({ streakCount: 5, lastStreakDate: "2026-12-25" }, "2026-12-26"), 5);
  assert.equal(currentStreak({ streakCount: 5, lastStreakDate: "2026-12-24" }, "2026-12-26"), 0);
  assert.equal(currentStreak({ streakCount: 2, lastStreakDate: "2026-12-31" }, "2027-01-01"), 2);
  assert.equal(currentStreak({ streakCount: 0, lastStreakDate: null }, "2026-12-26"), 0);
});
