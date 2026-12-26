"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { ExercisePicker } from "./ExercisePicker";
import { WorkoutExerciseRow, type BuilderExercise } from "./WorkoutExerciseRow";

interface WorkoutBuilderProps {
  mode: "create" | "edit";
  workoutId?: string;
  initialName?: string;
  initialDescription?: string;
  initialExercises?: BuilderExercise[];
}

/**
 * Shared by /workouts/new and /workouts/[id]/edit — same component, driven
 * by `mode` and initial values, so create/edit never drift into two
 * separate implementations of the same form.
 */
export function WorkoutBuilder({
  mode,
  workoutId,
  initialName = "",
  initialDescription = "",
  initialExercises = [],
}: WorkoutBuilderProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [exercises, setExercises] = useState<BuilderExercise[]>(initialExercises);
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateExercise(index: number, updates: Partial<BuilderExercise>) {
    setExercises((prev) => prev.map((ex, i) => (i === index ? { ...ex, ...updates } : ex)));
  }

  function removeExercise(index: number) {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  }

  function moveExercise(index: number, direction: "up" | "down") {
    setExercises((prev) => {
      const next = [...prev];
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (swapWith < 0 || swapWith >= next.length) return prev;
      const current = next[index];
      const target = next[swapWith];
      if (!current || !target) return prev;
      next[index] = target;
      next[swapWith] = current;
      return next;
    });
  }

  async function handleSubmit() {
    setError(null);

    if (!name.trim()) {
      setError("Give your workout a name.");
      return;
    }
    if (exercises.length === 0) {
      setError("Add at least one exercise.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name,
      description: description || undefined,
      exercises: exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        targetSets: ex.targetSets,
        targetRepsMin: ex.targetRepsMin,
        targetRepsMax: ex.targetRepsMax,
        targetWeight: ex.targetWeight,
        notes: ex.notes,
      })),
    };

    const res = await fetch(mode === "create" ? "/api/workouts" : `/api/workouts/${workoutId}`, {
      method: mode === "create" ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      const message =
        typeof data.error === "string" ? data.error : Object.values(data.error ?? {}).flat().join(" ") || "Couldn't save this workout.";
      setError(message);
      return;
    }

    const workout = await res.json();
    router.push(`/workouts/${workout.id}`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-body text-caption text-mist-400">Workout Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Push Day"
            className="rounded-button border border-void-700 bg-void-900 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-body text-caption text-mist-400">Description (optional)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="rounded-button border border-void-700 bg-void-900 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
          />
        </label>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-display-md text-mist-100">Exercises</h2>
          <Button type="button" variant="secondary" size="sm" onClick={() => setShowPicker(true)}>
            + Add Exercise
          </Button>
        </div>

        {exercises.length === 0 && (
          <p className="rounded-card border border-dashed border-void-700 px-4 py-8 text-center font-body text-body-sm text-mist-400">
            No exercises added yet.
          </p>
        )}

        {exercises.map((ex, index) => (
          <WorkoutExerciseRow
            key={`${ex.exerciseId}-${index}`}
            exercise={ex}
            index={index}
            total={exercises.length}
            onChange={updateExercise}
            onRemove={removeExercise}
            onMove={moveExercise}
          />
        ))}
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="flex gap-3">
        <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : mode === "create" ? "Create Workout" : "Save Changes"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      {showPicker && (
        <ExercisePicker
          excludeIds={exercises.map((e) => e.exerciseId)}
          onClose={() => setShowPicker(false)}
          onAdd={(exercise) => {
            setExercises((prev) => [...prev, { exerciseId: exercise.id, name: exercise.name }]);
            setShowPicker(false);
          }}
        />
      )}
    </div>
  );
}
