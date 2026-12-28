"use client";

import { useState } from "react";
import { SettingRow, Switch } from "@/components/ui/switch";
import { PREFS_COOKIE, serializePrefs, type DevicePrefs } from "@/lib/prefs";

// Motion and cursor effects for this device only, saved in a cookie so the
// page renders the right way before any script runs.
export function DeviceSettings({ initial }: { initial: DevicePrefs }) {
  const [prefs, setPrefs] = useState(initial);

  function save(next: DevicePrefs) {
    setPrefs(next);
    document.cookie = `${PREFS_COOKIE}=${serializePrefs(next)}; path=/; max-age=31536000; samesite=lax`;
    const html = document.documentElement;
    html.dataset.motion = next.motion;
    html.dataset.cursor = next.cursor;
    // The pointer listener reads the setting when it starts, so reload once
    // when cursor effects change to start or stop it cleanly.
    if (next.cursor !== prefs.cursor) window.location.reload();
  }

  return (
    <div className="flex flex-col">
      <SettingRow label="Reduce motion" note="Turns off page fades, glows that move, orbits and animated counters. Off follows your device setting.">
        <Switch
          label="Reduce motion"
          checked={prefs.motion === "reduce"}
          onChange={(on) => save({ ...prefs, motion: on ? "reduce" : "system" })}
        />
      </SettingRow>
      <SettingRow label="Cursor effects" note="The glow that follows your mouse, cards that light up under it and the slight tilt on rank cards.">
        <Switch label="Cursor effects" checked={prefs.cursor === "on"} onChange={(on) => save({ ...prefs, cursor: on ? "on" : "off" })} />
      </SettingRow>
    </div>
  );
}
