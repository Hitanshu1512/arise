"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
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
  // The finish bar is rendered into <body> so it stays pinned to the screen
  // even inside wrappers that animate (a transform makes "fixed" relative).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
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
  const allSets = exercises.flatMap((e) => e.sets);
  const doneSets = allSets.filter((x) => x.completed).length;

  return (
    <div className="flex flex-col gap-4 pb-28">
      <Card spotlight={false} className="relative overflow-hidden">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-body text-caption font-medium text-gold-500">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-500 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-500" />
              </span>
              Workout in progress
            </p>
            <h1 className="mt-1 font-display text-[2rem] leading-tight text-mist-100 md:text-display-lg">{workoutName}</h1>
          </div>
          <div className="text-right">
            <p className="font-data text-[2.25rem] leading-none text-mist-100" aria-label="Time elapsed" suppressHydrationWarning>
              {minutes}:{seconds.toString().padStart(2, "0")}
            </p>
            <p className="mt-1 font-body text-caption text-mist-400">elapsed</p>
          </div>
        </div>
        <div className="relative mt-5 flex items-center gap-3">
          <ProgressBar value={doneSets} max={Math.max(allSets.length, 1)} color="#4ADE80" label="Sets done" />
          <span className="shrink-0 font-data text-caption text-mist-400">
            {doneSets}/{allSets.length} sets
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={handleCancel} className="shrink-0 hover:text-crimson-500">
            Discard
          </Button>
        </div>
      </Card>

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
      {mounted &&
        createPortal(
          <div className="glass fixed bottom-[calc(64px+env(safe-area-inset-bottom))] left-0 right-0 z-10 rounded-none border-x-0 border-b-0 p-4 md:bottom-0 md:left-64">
            <div className="mx-auto max-w-6xl">
              <Button type="button" onClick={handleComplete} disabled={isCompleting} size="lg" className="w-full">
                {isCompleting ? "Finishing..." : "Complete workout"}
              </Button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
