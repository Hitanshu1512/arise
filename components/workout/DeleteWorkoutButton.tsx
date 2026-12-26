"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function DeleteWorkoutButton({ workoutId }: { workoutId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm("Delete this workout? This can't be undone. Past completed sessions are kept.")) {
      return;
    }

    setIsDeleting(true);
    const res = await fetch(`/api/workouts/${workoutId}`, { method: "DELETE" });
    setIsDeleting(false);

    if (res.ok) {
      router.push("/workouts");
      router.refresh();
    }
  }

  return (
    <Button type="button" variant="destructive" size="sm" onClick={handleDelete} disabled={isDeleting}>
      {isDeleting ? "Deleting..." : "Delete"}
    </Button>
  );
}
