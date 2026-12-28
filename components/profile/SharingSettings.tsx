"use client";

import { useState } from "react";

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
    <div className="flex flex-col gap-1" data-testid="sharing-settings">
      {SWITCHES.map((s) => (
        <label key={s.key} className="flex cursor-pointer items-start justify-between gap-4 rounded-button px-1 py-3">
          <span className="flex flex-col">
            <span className="font-body text-body-md text-mist-100">{s.label}</span>
            {s.note && <span className="font-body text-caption text-mist-400">{s.note}</span>}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={settings[s.key]}
            aria-label={s.label}
            disabled={saving === s.key}
            onClick={() => toggle(s.key)}
            className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 ${
              settings[s.key] ? "border-verdant-500 bg-verdant-500/30" : "border-void-700 bg-void-950"
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-[left] ${settings[s.key] ? "bg-verdant-500" : "bg-mist-400"}`}
              style={{ left: settings[s.key] ? "calc(100% - 1.25rem)" : "0.25rem" }}
            />
          </button>
        </label>
      ))}
      {error && <p className="font-body text-body-sm text-crimson-500" role="alert">{error}</p>}
    </div>
  );
}
