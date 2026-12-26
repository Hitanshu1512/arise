"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { SessionExerciseCard, type SessionExerciseData } from "./SessionExerciseCard";
import { RestTimer } from "./RestTimer";
import type { SetData } from "./SetRow";

interface ActiveSessionViewProps {
  sessionId: string;
  workoutName: string;
  startedAt: string; // ISO string
  exercises: SessionExerciseData[];
}

/**
 * Every mutation (add/update/delete set) hits the API immediately — there's
 * no "save at the end" step. This means a refresh or an accidental tab
 * close loses nothing: the session's current state is always what's in the
 * database, which is also what makes resuming an in-progress session after
 * navigation/refresh work without any client-side persistence.
 */
export function ActiveSessionView({ sessionId, workoutName, startedAt, exercises: initialExercises }: ActiveSessionViewProps) {
  const router = useRouter();
  const [exercises, setExercises] = useState(initialExercises);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [elapsed, setElapsed] = useState(() => Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000));

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  async function handleAddSet(sessionExerciseId: string) {
    const exercise = exercises.find((e) => e.id === sessionExerciseId);
    const lastSet = exercise?.sets[exercise.sets.length - 1];

    // New sets pre-fill from the previous set in this exercise (common case:
    // same weight, same reps) so logging is mostly just tapping "complete."
    const res = await fetch(`/api/sessions/${sessionId}/sets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionExerciseId,
        weight: lastSet?.weight ?? undefined,
        reps: lastSet?.reps ?? undefined,
      }),
    });

    if (!res.ok) {
      setError("Couldn't add a set. Try again.");
      return;
    }

    const newSet: SetData = await res.json();
    setExercises((prev) =>
      prev.map((ex) => (ex.id === sessionExerciseId ? { ...ex, sets: [...ex.sets, newSet] } : ex))
    );
  }

  async function handleUpdateSet(setId: string, updates: Partial<Pick<SetData, "weight" | "reps" | "rpe" | "completed">>) {
    // Optimistic update — the UI must feel instant during a workout.
    setExercises((prev) =>
      prev.map((ex) => ({
        ...ex,
        sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...updates } : s)),
      }))
    );

    if (updates.completed === true) {
      setShowRestTimer(true);
    }

    const res = await fetch(`/api/sessions/${sessionId}/sets/${setId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (!res.ok) {
      const body = res.status === 400 ? await res.json().catch(() => null) : null;
      setError(typeof body?.error === "string" ? body.error : "A set failed to save — check your connection.");
    }
  }

  async function handleDeleteSet(setId: string) {
    setExercises((prev) => prev.map((ex) => ({ ...ex, sets: ex.sets.filter((s) => s.id !== setId) })));

    const res = await fetch(`/api/sessions/${sessionId}/sets/${setId}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Couldn't delete that set — it may still appear after refresh.");
    }
  }

  async function handleComplete() {
    setIsCompleting(true);
    const res = await fetch(`/api/sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complete" }),
    });
    setIsCompleting(false);

    if (!res.ok) {
      setError("Couldn't complete the workout. Try again.");
      return;
    }

    router.push(`/sessions/${sessionId}`);
    router.refresh();
  }

  async function handleCancel() {
    if (!window.confirm("Discard this workout? Logged sets will not be saved to your history.")) return;

    const res = await fetch(`/api/sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });

    if (res.ok) {
      router.push("/workouts");
      router.refresh();
    }
  }

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-display-lg text-mist-100">{workoutName}</h1>
          <p className="font-data text-body-sm text-mist-400">
            {minutes}:{seconds.toString().padStart(2, "0")} elapsed
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={handleCancel}>
          Discard
        </Button>
      </div>

      {showRestTimer && <RestTimer onDismiss={() => setShowRestTimer(false)} />}

      {error && <ErrorMessage message={error} />}

      <div className="flex flex-col gap-4">
        {exercises.map((exercise) => (
          <SessionExerciseCard
            key={exercise.id}
            exercise={exercise}
            onAddSet={handleAddSet}
            onUpdateSet={handleUpdateSet}
            onDeleteSet={handleDeleteSet}
          />
        ))}
      </div>

      {/* Fixed to the bottom so "finish" is always reachable one-handed,
          above the mobile tab bar (which sits at the very bottom). */}
      <div className="fixed bottom-16 left-0 right-0 border-t border-void-700 bg-void-950/95 p-4 backdrop-blur md:bottom-0 md:left-60">
        <Button type="button" onClick={handleComplete} disabled={isCompleting} size="lg" className="w-full">
          {isCompleting ? "Finishing..." : "Complete Workout"}
        </Button>
      </div>
    </div>
  );
}
