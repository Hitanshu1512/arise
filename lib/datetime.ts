// Timezone-aware calendar helpers. Every "which day / which week is this"
// decision (streaks, daily/weekly quest windows) and every date shown in the
// UI goes through here, using the user's configured timezone — never the
// server's clock or bare UTC boundaries.
//
// Calendar days are represented as "YYYY-MM-DD" keys. Arithmetic on keys is
// pure calendar math, so it's unaffected by DST; converting a key to a real
// instant (startOfLocalDay) is where DST is handled.

export const DEFAULT_TIMEZONE = "Asia/Kolkata";
export const APP_LOCALE = "en-GB"; // "16 Oct 2026" — unambiguous day/month order

const dateKeyFormatters = new Map<string, Intl.DateTimeFormat>();
const wallClockFormatters = new Map<string, Intl.DateTimeFormat>();

function getFormatter(cache: Map<string, Intl.DateTimeFormat>, timeZone: string, options: Intl.DateTimeFormatOptions) {
  let f = cache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone, ...options });
    cache.set(timeZone, f);
  }
  return f;
}

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Timezones offered in the settings UI. Some runtimes list Kolkata under
 * its legacy alias "Asia/Calcutta", so the default is always included. */
export function listTimeZones(current?: string): string[] {
  const supported = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  return Array.from(new Set([DEFAULT_TIMEZONE, ...(current ? [current] : []), ...supported])).sort();
}

/** The local calendar date of an instant in the given timezone. */
export function toLocalDateKey(instant: Date, timeZone: string): string {
  const parts = getFormatter(dateKeyFormatters, timeZone, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function addDaysToKey(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday, for a calendar key. */
export function dayOfWeekForKey(dateKey: string): number {
  return new Date(`${dateKey}T00:00:00.000Z`).getUTCDay();
}

/** Offset (local wall clock minus UTC) in ms at a given instant. */
function offsetMs(instant: Date, timeZone: string): number {
  const parts = getFormatter(wallClockFormatters, timeZone, {
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const wallAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return wallAsUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/**
 * The first instant of a local calendar day. Handles DST: the offset is
 * checked both before and after the guess, and in zones where midnight
 * itself is skipped by a DST jump, the day starts at the first valid local
 * time instead (e.g. 01:00).
 */
export function startOfLocalDay(dateKey: string, timeZone: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number) as [number, number, number];
  const wallMidnightAsUtc = Date.UTC(y, m - 1, d);
  const first = wallMidnightAsUtc - offsetMs(new Date(wallMidnightAsUtc), timeZone);
  const second = wallMidnightAsUtc - offsetMs(new Date(first), timeZone);
  const candidates = [first, second].filter((t) => toLocalDateKey(new Date(t), timeZone) === dateKey);
  return new Date(candidates.length ? Math.min(...candidates) : Math.max(first, second));
}

// --- Display formatting ---

const DISPLAY_PRESETS = {
  date: { day: "numeric", month: "short", year: "numeric" }, // 16 Oct 2026
  shortDate: { day: "numeric", month: "short" }, // 16 Oct
  weekdayDate: { weekday: "short", day: "numeric", month: "short" }, // Fri 16 Oct
  monthYear: { month: "long", year: "numeric" }, // October 2026
  dateTime: { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }, // 16 Oct 2026, 10:38
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DatePreset = keyof typeof DISPLAY_PRESETS;

/** The one way dates are rendered in the app — always in the user's timezone. */
export function formatDate(value: Date | string, timeZone: string, preset: DatePreset = "date"): string {
  return new Intl.DateTimeFormat(APP_LOCALE, { timeZone, ...DISPLAY_PRESETS[preset] }).format(new Date(value));
}
