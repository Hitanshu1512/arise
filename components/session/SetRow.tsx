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
    const value = reps === "" ? null : Number(reps);
    const hasReps = value !== null && value >= 1;
    // A done set needs reps: clearing them un-ticks the set in the same save.
    onUpdate(set.id, set.completed && !hasReps ? { reps: value, completed: false } : { reps: value });
  }

  // Ticking sends the typed values with it: the blur save of the reps input
  // and this click go out together, and the tick may reach the server first.
  function typedValues() {
    return { weight: weight === "" ? null : Number(weight), reps: reps === "" ? null : Number(reps) };
  }

  // Reps typed but not yet saved still count, so tapping the tick right after
  // typing works (the input saves on blur, which fires before the click).
  const canComplete = Number(reps) >= 1;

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
        onClick={() => onUpdate(set.id, set.completed ? { completed: false } : { completed: true, ...typedValues() })}
        disabled={!set.completed && !canComplete}
        title={!set.completed && !canComplete ? "Enter reps first" : undefined}
        className={`ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-button border text-lg disabled:cursor-not-allowed disabled:opacity-40 ${
          set.completed ? "border-verdant-500 bg-verdant-500/20 text-verdant-500" : "border-void-700 text-mist-400"
        }`}
        aria-label={set.completed ? "Mark set incomplete" : canComplete ? "Mark set complete" : "Enter reps to mark set complete"}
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
