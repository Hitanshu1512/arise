import { test } from "node:test";
import assert from "node:assert/strict";
import { toLocalDateKey, startOfLocalDay, addDaysToKey, isValidTimeZone, formatDate, listTimeZones, DEFAULT_TIMEZONE } from "@/lib/datetime";
import { calculateStreakUpdate } from "@/services/progressionEngine";
import { signUpSchema, normalizeEmail } from "@/lib/validation/auth";
import { updateTimezoneSchema } from "@/lib/validation/profile";

const IST = "Asia/Kolkata";

test("local date flips exactly at local midnight, not UTC midnight", () => {
  assert.equal(toLocalDateKey(new Date("2026-10-15T18:29:59Z"), IST), "2026-10-15"); // 23:59:59 IST
  assert.equal(toLocalDateKey(new Date("2026-10-15T18:30:00Z"), IST), "2026-10-16"); // 00:00:00 IST
  assert.equal(toLocalDateKey(new Date("2026-10-16T02:00:00Z"), "America/Los_Angeles"), "2026-10-15");
});

test("workouts at 23:50 and 00:10 IST are consecutive streak days (same UTC day)", () => {
  const late = toLocalDateKey(new Date("2026-10-15T18:20:00Z"), IST);
  const early = toLocalDateKey(new Date("2026-10-15T18:40:00Z"), IST);
  const s1 = calculateStreakUpdate({ streakCount: 0, longestStreak: 0, lastStreakDate: null }, late);
  const s2 = calculateStreakUpdate(s1, early);
  assert.deepEqual([s1.streakCount, s2.streakCount], [1, 2]);
});

test("two workouts in one IST day that straddle UTC midnight count once", () => {
  const morning = toLocalDateKey(new Date("2026-10-15T19:00:00Z"), IST); // 00:30 IST 16 Oct
  const evening = toLocalDateKey(new Date("2026-10-16T14:00:00Z"), IST); // 19:30 IST 16 Oct
  const s1 = calculateStreakUpdate({ streakCount: 3, longestStreak: 3, lastStreakDate: "2026-10-15" }, morning);
  const s2 = calculateStreakUpdate(s1, evening);
  assert.deepEqual([s1.streakCount, s2.streakCount], [4, 4]);
});

test("a missed local day resets the streak", () => {
  const s = calculateStreakUpdate({ streakCount: 5, longestStreak: 9, lastStreakDate: "2026-10-13" }, toLocalDateKey(new Date("2026-10-15T10:00:00Z"), IST));
  assert.deepEqual(s, { streakCount: 1, longestStreak: 9, lastStreakDate: "2026-10-15" });
});

test("startOfLocalDay is the first instant of that local day in every zone, across a full year (DST included)", () => {
  for (const tz of [IST, "America/New_York", "Europe/London", "Australia/Sydney", "America/Santiago", "Asia/Tehran", "Pacific/Chatham"]) {
    let key = "2026-01-01";
    for (let i = 0; i < 366; i++, key = addDaysToKey(key, 1)) {
      const start = startOfLocalDay(key, tz);
      assert.equal(toLocalDateKey(start, tz), key, `${tz} ${key}`);
      assert.equal(toLocalDateKey(new Date(start.getTime() - 1000), tz), addDaysToKey(key, -1), `${tz} ${key} previous`);
    }
  }
});

test("timezone validation and display formatting use the user's zone", () => {
  assert.equal(isValidTimeZone("Asia/Kolkata"), true);
  assert.equal(isValidTimeZone("Mars/Olympus"), false);
  assert.equal(updateTimezoneSchema.safeParse({ timezone: "Mars/Olympus" }).success, false);
  assert.ok(listTimeZones().includes(DEFAULT_TIMEZONE));
  const instant = "2026-10-15T20:00:00Z"; // 16 Oct 01:30 IST, 15 Oct 13:00 Los Angeles
  assert.equal(formatDate(instant, IST), "16 Oct 2026");
  assert.equal(formatDate(instant, "America/Los_Angeles"), "15 Oct 2026");
});

test("emails are trimmed and lowercased before validation and storage", () => {
  assert.equal(normalizeEmail("  Alice@Example.COM "), "alice@example.com");
  const parsed = signUpSchema.parse({ email: " Bob@Test.Dev ", username: "bob_1", password: "password123" });
  assert.equal(parsed.email, "bob@test.dev");
  assert.equal(signUpSchema.safeParse({ email: "not-an-email", username: "bob_1", password: "password123" }).success, false);
});
