"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface TitleSelectProps {
  current: string;
  options: string[];
}

// Lets the user show any title they've earned from the skill trees.
export function TitleSelect({ current, options }: TitleSelectProps) {
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  // A title set before titles were tied to skills stays selectable until changed.
  const choices = options.includes(current) ? options : [current, ...options];

  async function handleChange(next: string) {
    const previous = value;
    setValue(next);
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/skills/title", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: next }),
    });

    if (!res.ok) {
      setValue(previous);
      setStatus("idle");
      setError("Couldn't change your title. Try again.");
      return;
    }
    setStatus("saved");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="title" className="font-body text-caption uppercase tracking-wide text-mist-400">
        Displayed title
      </label>
      <select
        id="title"
        value={value}
        disabled={status === "saving"}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
      >
        {choices.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      {status === "saved" && <p className="font-body text-caption text-verdant-500">Saved.</p>}
      {error && <p className="font-body text-caption text-crimson-500">{error}</p>}
    </div>
  );
}
