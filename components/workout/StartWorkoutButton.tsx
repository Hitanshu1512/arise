"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

interface StartWorkoutButtonProps {
  workoutId: string;
  size?: "sm" | "md" | "lg";
}

export function StartWorkoutButton({ workoutId, size = "lg" }: StartWorkoutButtonProps) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setIsStarting(true);
    setError(null);

    const res = await fetch(`/api/workouts/${workoutId}/sessions`, { method: "POST" });
    const data = await res.json();

    setIsStarting(false);

    if (res.status === 409) {
      // User already has an active session — send them there instead of
      // silently failing or allowing a second concurrent session.
      router.push(`/sessions/${data.activeSessionId}`);
      return;
    }

    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Couldn't start this workout.");
      return;
    }

    router.push(`/sessions/${data.id}`);
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" onClick={handleStart} disabled={isStarting} size={size}>
        {isStarting ? "Starting..." : "Start Workout"}
      </Button>
      {error && <ErrorMessage message={error} />}
    </div>
  );
}
