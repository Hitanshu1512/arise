import { test } from "node:test";
import assert from "node:assert/strict";
import { getPeriodWindow, evaluateRequirement, getQuestDisplayStatus, resolveQuestWindow } from "@/services/questEngine";
import { createWorkoutSchema } from "@/lib/validation/workout";
import { logSetSchema } from "@/lib/validation/session";
import { listExercisesQuerySchema } from "@/lib/validation/exercise";

const IST = "Asia/Kolkata";

test("weekly window is the user's local week, Monday 00:00 to next Monday 00:00", () => {
  // Monday 12 Oct 00:00 IST = Sunday 11 Oct 18:30 UTC
  for (const instant of ["2026-10-11T18:30:00Z", "2026-10-14T15:00:00Z", "2026-10-18T18:29:59Z"]) {
    const w = getPeriodWindow("WEEKLY", new Date(instant), IST);
    assert.equal(w.start.toISOString(), "2026-10-11T18:30:00.000Z", instant);
    assert.equal(w.end.toISOString(), "2026-10-18T18:30:00.000Z", instant);
  }
  // one second before local Monday midnight still belongs to the previous week
  assert.equal(getPeriodWindow("WEEKLY", new Date("2026-10-11T18:29:59Z"), IST).start.toISOString(), "2026-10-04T18:30:00.000Z");
});

test("daily window is the user's local calendar day", () => {
  const w = getPeriodWindow("DAILY", new Date("2026-10-16T05:00:00Z"), IST);
  assert.equal(w.start.toISOString(), "2026-10-15T18:30:00.000Z");
  assert.equal(w.end.toISOString(), "2026-10-16T18:30:00.000Z");
});

test("windows follow DST: New York week containing the March change is 167h, the day itself 23h", () => {
  const ny = "America/New_York"; // DST starts Sun 8 Mar 2026, 02:00 local
  const week = getPeriodWindow("WEEKLY", new Date("2026-03-06T15:00:00Z"), ny);
  assert.equal(week.start.toISOString(), "2026-03-02T05:00:00.000Z"); // Mon 00:00 EST
  assert.equal(week.end.toISOString(), "2026-03-09T04:00:00.000Z"); // Mon 00:00 EDT
  const day = getPeriodWindow("DAILY", new Date("2026-03-08T15:00:00Z"), ny);
  assert.equal((day.end.getTime() - day.start.getTime()) / 3_600_000, 23);
  const fallDay = getPeriodWindow("DAILY", new Date("2026-11-01T15:00:00Z"), ny);
  assert.equal((fallDay.end.getTime() - fallDay.start.getTime()) / 3_600_000, 25);
});

test("quest instances never overlap: a running instance is reused, a new one starts no earlier than the last ended", () => {
  const now = new Date("2026-10-14T12:00:00Z");
  const computed = { start: new Date("2026-10-11T18:30:00Z"), end: new Date("2026-10-18T18:30:00Z") };
  // old UTC-based instance still running -> reused (no second weekly quest after a timezone change)
  const utcWeek = { periodStart: new Date("2026-10-12T00:00:00Z"), periodEnd: new Date("2026-10-19T00:00:00Z") };
  assert.deepEqual(resolveQuestWindow(utcWeek, computed, now), { reuseLatest: true, window: { start: utcWeek.periodStart, end: utcWeek.periodEnd } });
  // previous instance ended after the new local window started -> new one is clipped
  const after = new Date("2026-10-19T02:00:00Z");
  const next = { start: new Date("2026-10-18T18:30:00Z"), end: new Date("2026-10-25T18:30:00Z") };
  assert.deepEqual(resolveQuestWindow(utcWeek, next, after), { reuseLatest: false, window: { start: utcWeek.periodEnd, end: next.end } });
  // no history -> computed window as-is
  assert.deepEqual(resolveQuestWindow(null, computed, now), { reuseLatest: false, window: computed });
});

test("requirement progress is capped at target and completes exactly at target", () => {
  assert.deepEqual(evaluateRequirement(9, 10), { progress: 9, completed: false });
  assert.deepEqual(evaluateRequirement(10, 10), { progress: 10, completed: true });
  assert.deepEqual(evaluateRequirement(14, 10), { progress: 10, completed: true });
});

test("expired is derived: only uncompleted quests past their window", () => {
  const now = new Date("2026-10-16T12:00:00Z");
  assert.equal(getQuestDisplayStatus("IN_PROGRESS", new Date("2026-10-16T00:00:00Z"), now), "EXPIRED");
  assert.equal(getQuestDisplayStatus("IN_PROGRESS", new Date("2026-10-17T00:00:00Z"), now), "IN_PROGRESS");
  assert.equal(getQuestDisplayStatus("COMPLETED", new Date("2026-10-01T00:00:00Z"), now), "COMPLETED");
});

const cuid = "ckabcdefghijklmnopqrstuvw";

test("workout validation rejects an inverted rep range", () => {
  assert.equal(createWorkoutSchema.safeParse({ name: "X", exercises: [{ exerciseId: cuid, targetRepsMin: 12, targetRepsMax: 8 }] }).success, false);
  assert.equal(createWorkoutSchema.safeParse({ name: "X", exercises: [{ exerciseId: cuid, targetRepsMin: 8, targetRepsMax: 12 }] }).success, true);
  assert.equal(createWorkoutSchema.safeParse({ name: "X", exercises: [{ exerciseId: cuid, targetRepsMin: 8 }] }).success, true);
});

test("set validation bounds weight, reps and RPE", () => {
  assert.equal(logSetSchema.safeParse({ sessionExerciseId: cuid, weight: 2001 }).success, false);
  assert.equal(logSetSchema.safeParse({ sessionExerciseId: cuid, reps: -1 }).success, false);
  assert.equal(logSetSchema.safeParse({ sessionExerciseId: cuid, rpe: 11 }).success, false);
  assert.equal(logSetSchema.safeParse({ sessionExerciseId: cuid, weight: 62.5, reps: 8, rpe: 8 }).success, true);
});

test("exercise query validation rejects unknown enum values", () => {
  assert.equal(listExercisesQuerySchema.safeParse({ category: "NOPE" }).success, false);
  assert.equal(listExercisesQuerySchema.safeParse({ difficulty: "9" }).success, false);
  assert.equal(listExercisesQuerySchema.safeParse({ muscleGroup: "CHEST", difficulty: "3" }).success, true);
});

test("clearing a set's weight or reps stores null, not 0", async () => {
  const { updateSetSchema } = await import("@/lib/validation/session");
  assert.deepEqual(updateSetSchema.parse({ weight: null }), { weight: null });
  assert.deepEqual(updateSetSchema.parse({ reps: null }), { reps: null });
  assert.deepEqual(updateSetSchema.parse({ weight: "80" }), { weight: 80 });
  assert.equal(updateSetSchema.safeParse({ weight: -1 }).success, false);
});
