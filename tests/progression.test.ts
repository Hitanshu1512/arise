import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateProgression, calculatePRCandidates, calculateStreakUpdate, classifyPRCandidate } from "@/services/progressionEngine";
import { calculateLevelProgress, xpRequiredForLevel, MAX_LEVEL, XP_CONFIG } from "@/config/progression";

const ex = (difficulty: number, statWeights: Record<string, number>, sets: Array<[number | null, number | null, boolean]>) => ({
  exercise: { difficulty, statWeights },
  sets: sets.map(([weight, reps, completed]) => ({ weight, reps, completed })),
});

test("XP follows the documented formula and ignores incomplete sets", () => {
  const r = calculateProgression([ex(3, { strength: 0.75, agility: 0.25 }, [[60, 8, true], [60, 8, false]])]);
  const perSet = (5 + 0.5 * Math.sqrt(480)) * 1.3;
  assert.equal(r.xpEarned, Math.round(25 + perSet));
});

test("same input always produces the same result (deterministic)", () => {
  const input = [ex(2, { endurance: 1 }, [[null, 20, true], [10, 10, true]])];
  assert.deepEqual(calculateProgression(input), calculateProgression(input));
});

test("absurd weight/reps are capped per set", () => {
  const r = calculateProgression([ex(5, { strength: 1 }, [[2000, 500, true]])]);
  assert.equal(r.xpEarned, XP_CONFIG.SESSION_COMPLETION_BONUS + XP_CONFIG.MAX_XP_PER_SET);
});

test("only the first 40 completed sets are rewarded", () => {
  const sets = Array.from({ length: 100 }, () => [null, null, true] as [null, null, boolean]);
  const r = calculateProgression([ex(1, { strength: 1 }, sets)]);
  assert.equal(r.xpEarned, 25 + 40 * 5);
  assert.equal(r.statGains.strength, 40);
});

test("no completed sets -> no XP, no stats", () => {
  assert.deepEqual(calculateProgression([ex(3, { strength: 1 }, [[50, 5, false]])]), { xpEarned: 0, statGains: {}, skillBonusXP: 0 });
});

test("skill XP bonus applies to each stat's share of a set, and stats stay the same", () => {
  const input = [ex(3, { strength: 0.75, agility: 0.25 }, [[60, 8, true]])];
  const plain = calculateProgression(input);
  const boosted = calculateProgression(input, { strength: 20, agility: 0 });
  const perSet = (5 + 0.5 * Math.sqrt(480)) * 1.3;
  assert.equal(boosted.xpEarned, Math.round(25 + perSet * (1 + 0.75 * 0.2)));
  assert.equal(boosted.skillBonusXP, boosted.xpEarned - plain.xpEarned);
  assert.ok(boosted.skillBonusXP > 0);
  assert.deepEqual(boosted.statGains, plain.statGains);
  assert.equal(plain.skillBonusXP, 0);
});

test("skill bonus for an untrained stat gives nothing, and the session cap still holds", () => {
  const input = [ex(1, { endurance: 1 }, [[null, 20, true]])];
  assert.equal(calculateProgression(input, { strength: 30 }).skillBonusXP, 0);
  const huge = [ex(5, { strength: 1 }, Array.from({ length: 40 }, () => [2000, 500, true] as [number, number, boolean]))];
  const r = calculateProgression(huge, { strength: 30 });
  assert.equal(r.xpEarned, XP_CONFIG.MAX_SESSION_XP);
  assert.ok(r.skillBonusXP >= 0 && r.skillBonusXP <= r.xpEarned);
});

test("no completed sets -> no skill bonus either", () => {
  assert.equal(calculateProgression([ex(3, { strength: 1 }, [[50, 5, false]])], { strength: 30 }).xpEarned, 0);
});

test("level progression handles multi-level jumps and the cap", () => {
  assert.deepEqual(calculateLevelProgress(0), { level: 1, currentXP: 0, xpToNextLevel: 100, lifetimeXP: 0 });
  const l1 = xpRequiredForLevel(1), l2 = xpRequiredForLevel(2);
  assert.equal(calculateLevelProgress(l1 + l2 + 7).level, 3);
  assert.equal(calculateLevelProgress(l1 + l2 + 7).currentXP, 7);
  const max = calculateLevelProgress(10_000_000);
  assert.equal(max.level, MAX_LEVEL);
  assert.equal(max.xpToNextLevel, 0);
});

test("PR candidates: best per metric, completed sets only, bodyweight gets reps only", () => {
  const c = calculatePRCandidates([
    { exerciseId: "bench", sets: [
      { id: "a", completed: true, weight: 60, reps: 8 },
      { id: "b", completed: true, weight: 65, reps: 5 },
      { id: "c", completed: false, weight: 200, reps: 1 },
    ] },
    { exerciseId: "pullup", sets: [{ id: "d", completed: true, weight: null, reps: 10 }] },
  ]);
  const get = (e: string, m: string) => c.find((x) => x.exerciseId === e && x.metricType === m);
  assert.equal(get("bench", "MAX_WEIGHT")?.setEntryId, "b");
  assert.equal(get("bench", "MAX_VOLUME")?.setEntryId, "a");
  assert.deepEqual(c.filter((x) => x.exerciseId === "pullup").map((x) => x.metricType), ["MAX_REPS"]);
});

test("streak: same day no-op, consecutive increments, gap resets, longest kept", () => {
  let s = { streakCount: 0, longestStreak: 0, lastStreakDate: null as string | null };
  s = calculateStreakUpdate(s, "2026-10-14"); assert.equal(s.streakCount, 1);
  s = calculateStreakUpdate(s, "2026-10-14"); assert.equal(s.streakCount, 1);
  s = calculateStreakUpdate(s, "2026-10-15"); assert.equal(s.streakCount, 2);
  s = calculateStreakUpdate(s, "2026-10-18"); assert.deepEqual(s, { streakCount: 1, longestStreak: 2, lastStreakDate: "2026-10-18" });
});

test("streak crosses month/year boundaries", () => {
  const s = calculateStreakUpdate({ streakCount: 4, longestStreak: 4, lastStreakDate: "2026-12-31" }, "2027-01-01");
  assert.equal(s.streakCount, 5);
});

test("PR classification: first value is a baseline; only strict improvements count", () => {
  assert.equal(classifyPRCandidate(60, null), "BASELINE");
  assert.equal(classifyPRCandidate(65, 60), "IMPROVEMENT");
  assert.equal(classifyPRCandidate(60, 60), "NONE");
  assert.equal(classifyPRCandidate(40, 60), "NONE");
});
