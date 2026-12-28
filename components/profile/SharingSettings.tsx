"use client";

import { useState } from "react";
import { SettingRow, Switch } from "@/components/ui/switch";

const SWITCHES = [
  { key: "shareWorkouts", label: "Finished workouts", note: "Workout name, sets done and XP. Weights aren't shown." },
  { key: "sharePRs", label: "Personal records", note: "New records with the weight or reps." },
  { key: "shareLevelUps", label: "Level and rank ups", note: "" },
  { key: "shareAchievements", label: "Achievements and weekly quests", note: "" },
  { key: "shareLeaderboard", label: "My weekly XP on leaderboards", note: "Off hides you from friends' and squads' leaderboards." },
] as const;

type Settings = Record<(typeof SWITCHES)[number]["key"], boolean>;

// Each switch takes effect at once and also applies to past activity:
// turning one off hides those items from friends and squad-mates.
export function SharingSettings({ initial }: { initial: Settings }) {
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(key: keyof Settings) {
    const next = !settings[key];
    setSaving(key);
    setError(null);
    setSettings((s) => ({ ...s, [key]: next }));
    const res = await fetch("/api/social/sharing", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [key]: next }) });
    if (!res.ok) {
      setSettings((s) => ({ ...s, [key]: !next }));
      setError("Couldn't save that change. Try again.");
    }
    setSaving(null);
  }

  return (
    <div className="flex flex-col" data-testid="sharing-settings">
      {SWITCHES.map((s) => (
        <SettingRow key={s.key} label={s.label} note={s.note || undefined}>
          <Switch checked={settings[s.key]} label={s.label} disabled={saving === s.key} onChange={() => toggle(s.key)} />
        </SettingRow>
      ))}
      {error && <p className="font-body text-body-sm text-crimson-500" role="alert">{error}</p>}
    </div>
  );
}
