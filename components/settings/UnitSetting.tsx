"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import type { WeightUnit } from "@/lib/units";

const OPTIONS: { value: WeightUnit; label: string }[] = [
  { value: "KG", label: "Kilograms (kg)" },
  { value: "LB", label: "Pounds (lb)" },
];

// Segmented control for the weight unit. Saved to the account, so it applies
// on every device. Only display and entry change; stored weights stay in kg.
export function UnitSetting({ initial }: { initial: WeightUnit }) {
  const router = useRouter();
  const [unit, setUnit] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  async function choose(next: WeightUnit) {
    if (next === unit) return;
    const previous = unit;
    setUnit(next);
    setError(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weightUnit: next }),
    });
    if (!res.ok) {
      setUnit(previous);
      setError("Couldn't save that change. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label="Weight unit" className="inline-flex self-start rounded-button border border-white/10 bg-void-950/70 p-1">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={unit === o.value}
            onClick={() => choose(o.value)}
            className={cn(
              "rounded-[6px] px-3 py-1.5 font-body text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500",
              unit === o.value ? "bg-ion-500 text-white shadow-[0_0_16px_-4px_rgba(124,92,255,0.9)]" : "text-mist-400 hover:text-mist-100"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {error && <p className="font-body text-body-sm text-crimson-500" role="alert">{error}</p>}
    </div>
  );
}
