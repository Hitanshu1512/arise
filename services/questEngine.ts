import { toLocalDateKey, startOfLocalDay, addDaysToKey, dayOfWeekForKey } from "@/lib/datetime";

// Pure calculation — no database access. Mirrors the progressionEngine
// split (calculation vs. persistence) established in Phase 4/5.

export interface PeriodWindow {
  start: Date;
  end: Date; // exclusive
}

/**
 * Computes the current period window for a quest in the user's timezone.
 * DAILY = the user's current local calendar day. WEEKLY = the user's
 * current local week, Monday 00:00 through the next Monday 00:00. Bounds
 * are real instants, so a DST change inside a window simply makes that
 * day 23 or 25 hours long.
 *
 * A new day/week naturally produces a new window, and therefore a fresh
 * UserQuest row, with no scheduler or reset job needed.
 */
export function getPeriodWindow(period: "DAILY" | "WEEKLY", now: Date, timeZone: string): PeriodWindow {
  const today = toLocalDateKey(now, timeZone);

  if (period === "DAILY") {
    return { start: startOfLocalDay(today, timeZone), end: startOfLocalDay(addDaysToKey(today, 1), timeZone) };
  }

  const daysSinceMonday = (dayOfWeekForKey(today) + 6) % 7;
  const monday = addDaysToKey(today, -daysSinceMonday);
  return { start: startOfLocalDay(monday, timeZone), end: startOfLocalDay(addDaysToKey(monday, 7), timeZone) };
}

/**
 * Decides which window a quest instance covers, given the user's latest
 * existing instance for that quest. Instances never overlap in time:
 *  - if the latest instance is still running, keep using it (even if the
 *    user has since changed timezone), so a quest can't be completed twice
 *    for the same period;
 *  - otherwise start a new instance from the current local window, but no
 *    earlier than the previous instance ended.
 * This also makes the switch from the old UTC windows safe: an existing
 * UTC-based instance simply runs to its end.
 */
export function resolveQuestWindow(
  latest: { periodStart: Date; periodEnd: Date } | null,
  computed: PeriodWindow,
  now: Date
): { reuseLatest: boolean; window: PeriodWindow } {
  if (latest && latest.periodStart <= now && now < latest.periodEnd) {
    return { reuseLatest: true, window: { start: latest.periodStart, end: latest.periodEnd } };
  }
  const start = latest && latest.periodEnd > computed.start ? latest.periodEnd : computed.start;
  return { reuseLatest: false, window: { start, end: computed.end } };
}

export interface RequirementEvaluation {
  progress: number; // capped at target
  completed: boolean;
}

/** The one place "have we hit the target" is decided — same function for
 * every requirement type, quest or achievement. */
export function evaluateRequirement(currentValue: number, target: number): RequirementEvaluation {
  const progress = Math.min(currentValue, target);
  return { progress, completed: currentValue >= target };
}

export type QuestDisplayStatus = "IN_PROGRESS" | "COMPLETED" | "EXPIRED";

/**
 * EXPIRED is deliberately a read-time derived state, not a stored/swept DB
 * status — a background job to mark rows EXPIRED would be scheduling
 * complexity the spec explicitly said to avoid unless actually required.
 * A quest is EXPIRED for display purposes if its window has passed and it
 * was never completed.
 */
export function getQuestDisplayStatus(
  status: "IN_PROGRESS" | "COMPLETED",
  periodEnd: Date,
  now: Date
): QuestDisplayStatus {
  if (status === "COMPLETED") return "COMPLETED";
  return now >= periodEnd ? "EXPIRED" : "IN_PROGRESS";
}
