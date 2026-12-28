import { test } from "node:test";
import assert from "node:assert/strict";
import { buildActivityEvents, describeActivity, SWITCH_FOR_TYPE } from "@/services/activityEngine";
import { ARTICLES, getArticle, readingMinutes } from "@/content/articles";

const base = {
  sessionId: "s1",
  workoutName: "Push Day",
  exerciseCount: 2,
  setsCompleted: 7,
  totalXpEarned: 162,
  previousLevel: 4,
  newLevel: 4,
  personalRecords: [],
  achievements: [],
  quests: [],
};

test("a plain workout produces only a workout event", () => {
  const ev = buildActivityEvents(base);
  assert.deepEqual(ev.map((e) => e.type), ["WORKOUT_COMPLETED"]);
  assert.equal(ev[0]!.sourceKey, "workout:s1");
  assert.equal(describeActivity("WORKOUT_COMPLETED", ev[0]!.payload), "Finished Push Day · 7 sets · +162 XP");
});

test("baseline records and daily quests are left out", () => {
  const ev = buildActivityEvents({
    ...base,
    personalRecords: [{ exerciseName: "Bench Press", metricType: "MAX_WEIGHT", value: 60, isBaseline: true }],
    quests: [{ name: "Show Up", period: "DAILY" }],
  });
  assert.deepEqual(ev.map((e) => e.type), ["WORKOUT_COMPLETED"]);
});

test("records, level, rank, achievements and weekly quests each give one event", () => {
  const ev = buildActivityEvents({
    ...base,
    previousLevel: 9,
    newLevel: 10,
    personalRecords: [
      { exerciseName: "Bench Press", metricType: "MAX_WEIGHT", value: 65, isBaseline: false },
      { exerciseName: "Bench Press", metricType: "MAX_REPS", value: 10, isBaseline: false },
    ],
    achievements: [{ name: "Level 10" }],
    quests: [{ name: "Show Up", period: "DAILY" }, { name: "Consistent Effort", period: "WEEKLY" }],
  });
  assert.deepEqual(ev.map((e) => e.type), ["WORKOUT_COMPLETED", "PERSONAL_RECORD", "LEVEL_UP", "RANK_UP", "ACHIEVEMENT_UNLOCKED", "QUEST_COMPLETED"]);
  assert.equal(new Set(ev.map((e) => e.sourceKey)).size, ev.length, "source keys are unique");
  const pr = ev.find((e) => e.type === "PERSONAL_RECORD")!;
  assert.equal(describeActivity("PERSONAL_RECORD", pr.payload), "New PRs: Bench Press heaviest set 65 kg, Bench Press most reps 10 reps");
  assert.equal(describeActivity("RANK_UP", ev.find((e) => e.type === "RANK_UP")!.payload), "Climbed to D-Rank");
  assert.equal(describeActivity("QUEST_COMPLETED", ev.find((e) => e.type === "QUEST_COMPLETED")!.payload), "Cleared Consistent Effort");
});

test("feed text: singular set, rounded values", () => {
  assert.equal(describeActivity("WORKOUT_COMPLETED", { workoutName: "Quick", setsCompleted: 1, xpEarned: 20 }), "Finished Quick · 1 set · +20 XP");
  assert.equal(
    describeActivity("PERSONAL_RECORD", { records: [{ exerciseName: "Bench Press", metricType: "ESTIMATED_1RM", value: 82.33333333 }] }),
    "New PR: Bench Press estimated max 82.3 kg"
  );
});

test("level up within a rank gives no rank event", () => {
  const ev = buildActivityEvents({ ...base, previousLevel: 4, newLevel: 6 });
  assert.deepEqual(ev.map((e) => e.type), ["WORKOUT_COMPLETED", "LEVEL_UP"]);
});

test("every activity type has a sharing switch", () => {
  for (const t of ["WORKOUT_COMPLETED", "PERSONAL_RECORD", "LEVEL_UP", "RANK_UP", "ACHIEVEMENT_UNLOCKED", "QUEST_COMPLETED"] as const) {
    assert.ok(SWITCH_FOR_TYPE[t], t);
  }
});

test("articles: unique slugs, content present, lookups work", () => {
  assert.equal(new Set(ARTICLES.map((a) => a.slug)).size, ARTICLES.length);
  for (const a of ARTICLES) {
    assert.ok(a.blocks.length >= 4 && a.title && a.summary, a.slug);
    assert.ok(readingMinutes(a) >= 2);
    assert.equal(getArticle(a.slug), a);
  }
  assert.equal(getArticle("missing"), undefined);
});
