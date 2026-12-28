// Per-device display preferences, kept in a cookie so the server can render
// the right attributes on <html> before any script runs (no flash).
// Weight units are per account instead (User.weightUnit), see lib/units.ts.
export const PREFS_COOKIE = "uprank-prefs";

export type MotionPref = "system" | "reduce";
export type CursorPref = "on" | "off";
export interface DevicePrefs {
  motion: MotionPref;
  cursor: CursorPref;
}

export const DEFAULT_PREFS: DevicePrefs = { motion: "system", cursor: "on" };

export function parsePrefs(raw: string | undefined | null): DevicePrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Partial<DevicePrefs>;
    return {
      motion: v.motion === "reduce" ? "reduce" : "system",
      cursor: v.cursor === "off" ? "off" : "on",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function serializePrefs(p: DevicePrefs): string {
  return encodeURIComponent(JSON.stringify(p));
}
