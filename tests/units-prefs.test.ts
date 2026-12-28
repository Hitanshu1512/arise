import { test } from "node:test";
import assert from "node:assert/strict";
import { displayToKg, formatWeight, kgToDisplay, unitLabel } from "@/lib/units";
import { DEFAULT_PREFS, parsePrefs, serializePrefs } from "@/lib/prefs";
import { formatPRValue } from "@/lib/format";
import { describeActivity } from "@/services/activityEngine";

test("kg is shown unchanged, rounded to 0.1", () => {
  assert.equal(kgToDisplay(82.3333, "KG"), 82.3);
  assert.equal(formatWeight(60, "KG"), "60 kg");
  assert.equal(unitLabel("KG"), "kg");
});

test("pounds convert both ways and read back as typed", () => {
  assert.equal(kgToDisplay(100, "LB"), 220.5);
  for (const typed of [135, 45, 2.5, 315, 97.5]) {
    const stored = displayToKg(typed, "LB");
    assert.equal(kgToDisplay(stored, "LB"), typed, `${typed} lb round-trips`);
  }
  assert.equal(displayToKg(60, "KG"), 60);
  assert.equal(formatWeight(displayToKg(135, "LB"), "LB"), "135 lb");
});

test("records and feed text follow the reader's unit; reps never convert", () => {
  assert.equal(formatPRValue("MAX_WEIGHT", 100, "LB"), "220.5 lb");
  assert.equal(formatPRValue("MAX_WEIGHT", 100), "100 kg");
  assert.equal(formatPRValue("MAX_REPS", 12, "LB"), "12 reps");
  const payload = { records: [{ exerciseName: "Bench Press", metricType: "MAX_WEIGHT", value: 100 }, { exerciseName: "Bench Press", metricType: "MAX_REPS", value: 10 }] };
  assert.equal(describeActivity("PERSONAL_RECORD", payload, "LB"), "New PRs: Bench Press heaviest set 220.5 lb, Bench Press most reps 10 reps");
  assert.equal(describeActivity("PERSONAL_RECORD", payload), "New PRs: Bench Press heaviest set 100 kg, Bench Press most reps 10 reps");
});

test("device settings cookie: defaults, round trip, and junk is ignored", () => {
  assert.deepEqual(parsePrefs(undefined), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs("not json"), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs(serializePrefs({ motion: "reduce", cursor: "off" })), { motion: "reduce", cursor: "off" });
  assert.deepEqual(parsePrefs(encodeURIComponent(JSON.stringify({ motion: "wild", cursor: 3 }))), DEFAULT_PREFS);
});
