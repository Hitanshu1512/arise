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

import { readFileSync } from "node:fs";
import { WORKOUT_LIBRARY, gradeForDifficulty, getLibraryWorkout, repsLabel } from "@/config/workout-library";
test("library: grades from average difficulty", () => {
  assert.equal(gradeForDifficulty(1), "E");
  assert.equal(gradeForDifficulty(1.67), "D");
  assert.equal(gradeForDifficulty(3), "C");
  assert.equal(gradeForDifficulty(3.5), "B");
  assert.equal(gradeForDifficulty(5), "A");
});
test("library: every template uses seeded exercises, unique keys, valid targets", () => {
  const seed = readFileSync("prisma/seed.ts", "utf8") + readFileSync("prisma/gym-exercises.ts", "utf8");
  const keys = new Set<string>();
  for (const w of WORKOUT_LIBRARY) {
    assert.ok(!keys.has(w.key), `duplicate key ${w.key}`);
    keys.add(w.key);
    assert.ok(w.exercises.length > 0);
    for (const e of w.exercises) {
      assert.ok(seed.includes(`name: ${JSON.stringify(e.exercise)}`) || seed.includes(`name: "${e.exercise}"`), `${e.exercise} not seeded`);
      assert.ok(e.sets >= 1 && e.sets <= 20, `${w.key} ${e.exercise} sets`);
      if (e.repsMin != null) assert.ok(e.repsMin >= 1 && e.repsMin <= 200, `${w.key} ${e.exercise} repsMin`);
      if (e.repsMax != null) assert.ok(e.repsMin != null && e.repsMin <= e.repsMax && e.repsMax <= 200, `${w.key} ${e.exercise} repsMax`);
      if (e.note) assert.ok(e.note.length <= 300);
    }
    assert.ok(w.name.length <= 80 && w.description.length <= 500);
    assert.equal(new Set(w.exercises.map((e) => e.exercise)).size, w.exercises.length, `${w.key} repeats an exercise`);
  }
  assert.equal(getLibraryWorkout("nope"), undefined);
});

test("library: the two weekly plans, six days each, warm-up first and stretching last", () => {
  for (const group of ["single", "double"] as const) {
    const days = WORKOUT_LIBRARY.filter((w) => w.group === group);
    assert.equal(days.length, 6, group);
    assert.deepEqual(days.map((d) => d.name.slice(0, 3)), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    for (const d of days) {
      assert.equal(d.exercises[0]!.exercise, "Warm-Up");
      assert.equal(d.exercises.at(-1)!.exercise, "Stretching");
    }
  }
  const pushUps = getLibraryWorkout("single-tue-chest")!.exercises.find((e) => e.exercise === "Push-Up")!;
  assert.equal(repsLabel(pushUps), "4 × 20");
  const pullUps = getLibraryWorkout("double-mon-back-biceps")!.exercises.find((e) => e.exercise === "Pull-Up")!;
  assert.equal(repsLabel(pullUps), "3 × 6+");
  assert.match(pullUps.note!, /At least 6/);
  assert.equal(repsLabel(getLibraryWorkout("single-sat-max-power")!.exercises[1]!), "3 × max");
  assert.equal(repsLabel({ sets: 3, repsMin: 10, repsMax: 12 }), "3 × 10–12");
  assert.equal(getLibraryWorkout("single-fri-arms")!.exercises.length, 12);
});

test("library: nine muscle-targeted sessions", () => {
  const t = WORKOUT_LIBRARY.filter((w) => w.group === "targeted");
  assert.deepEqual(t.map((w) => w.name), ["Neck", "Forearms & Grip", "Upper Chest", "Triceps", "Biceps", "Abs & Core", "Glutes", "Calves", "Side & Rear Delts"]);
  for (const w of t) assert.ok(w.exercises.length >= 5 && w.exercises[0]!.exercise === "Warm-Up" && w.exercises.at(-1)!.exercise === "Stretching", w.key);
  const neck = getLibraryWorkout("target-neck")!;
  assert.equal(repsLabel(neck.exercises[1]!), "3 × 15–20");
});
