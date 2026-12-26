"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

interface TimezoneSelectProps {
  current: string;
  options: string[];
}

// Decides which calendar day a workout counts for (streaks) and when daily
// and weekly quests reset.
export function TimezoneSelect({ current, options }: TimezoneSelectProps) {
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleChange(next: string) {
    const previous = value;
    setValue(next);
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timezone: next }),
    });

    if (!res.ok) {
      setValue(previous);
      setStatus("idle");
      setError("Couldn't save your timezone. Try again.");
      return;
    }

    setStatus("saved");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="timezone" className="font-body text-caption uppercase tracking-wide text-mist-400">
        Timezone
      </label>
      <select
        id="timezone"
        value={value}
        disabled={status === "saving"}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
      >
        {options.map((tz) => (
          <option key={tz} value={tz}>
            {tz.replace(/_/g, " ")}
          </option>
        ))}
      </select>
      <p className="font-body text-caption text-mist-400">
        Used for streak days and quest resets. Changing it affects future workouts only — past streak days and completed
        quests keep their recorded dates.
        {status === "saved" && <span className="text-verdant-500"> Saved.</span>}
      </p>
      {error && <ErrorMessage message={error} />}
    </div>
  );
}
