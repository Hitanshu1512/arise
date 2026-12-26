"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

// Copies a starter workout into the user's list, then opens it (it has the Start button).
export function AddLibraryWorkoutButton({ libraryKey, label = "Add to my workouts" }: { libraryKey: string; label?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setPending(true);
    setError(null);
    const res = await fetch(`/api/library/${libraryKey}`, { method: "POST" });
    if (!res.ok) {
      setPending(false);
      setError("Couldn't add this workout — try again.");
      return;
    }
    const { id } = await res.json();
    router.push(`/workouts/${id}`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1">
      <Button size="sm" onClick={add} disabled={pending}>
        {pending ? "Adding…" : label}
      </Button>
      {error && <p className="font-body text-caption text-crimson-500">{error}</p>}
    </div>
  );
}
