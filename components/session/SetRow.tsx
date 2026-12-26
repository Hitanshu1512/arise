"use client";

import { useState } from "react";

export interface SetData {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  completed: boolean;
}

interface SetRowProps {
  set: SetData;
  onUpdate: (setId: string, updates: Partial<Pick<SetData, "weight" | "reps" | "rpe" | "completed">>) => void;
  onDelete: (setId: string) => void;
}

/**
 * The single most-used control in the product — must be fast to operate
 * one-handed between sets. Large tap target for the complete toggle,
 * numeric inputs sized for thumb use, no confirmation dialogs on the
 * happy path (only deletion asks to confirm implicitly via a separate tap).
 */
export function SetRow({ set, onUpdate, onDelete }: SetRowProps) {
  const [weight, setWeight] = useState(set.weight?.toString() ?? "");
  const [reps, setReps] = useState(set.reps?.toString() ?? "");

  function commitWeight() {
    const value = weight === "" ? undefined : Number(weight);
    onUpdate(set.id, { weight: value ?? null });
  }

  function commitReps() {
    const value = reps === "" ? undefined : Number(reps);
    onUpdate(set.id, { reps: value ?? null });
  }

  return (
    <div className={`flex items-center gap-2 rounded-button border px-2 py-2 ${set.completed ? "border-verdant-500/40 bg-verdant-500/5" : "border-void-700"}`}>
      <span className="w-6 shrink-0 text-center font-data text-data-md text-mist-400">{set.setNumber}</span>

      <input
        type="number"
        inputMode="decimal"
        placeholder="Weight"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        onBlur={commitWeight}
        className="w-20 rounded-button border border-void-700 bg-void-950 px-2 py-2 text-center font-data text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
      />
      <span className="font-body text-caption text-mist-600">×</span>
      <input
        type="number"
        inputMode="numeric"
        placeholder="Reps"
        value={reps}
        onChange={(e) => setReps(e.target.value)}
        onBlur={commitReps}
        className="w-16 rounded-button border border-void-700 bg-void-950 px-2 py-2 text-center font-data text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
      />

      <button
        type="button"
        onClick={() => onUpdate(set.id, { completed: !set.completed })}
        className={`ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-button border text-lg ${
          set.completed ? "border-verdant-500 bg-verdant-500/20 text-verdant-500" : "border-void-700 text-mist-400"
        }`}
        aria-label={set.completed ? "Mark set incomplete" : "Mark set complete"}
      >
        {set.completed ? "✓" : ""}
      </button>

      <button
        type="button"
        onClick={() => onDelete(set.id)}
        className="shrink-0 rounded-button px-2 py-2 font-body text-caption text-mist-600 hover:text-crimson-500"
        aria-label="Delete set"
      >
        ✕
      </button>
    </div>
  );
}
