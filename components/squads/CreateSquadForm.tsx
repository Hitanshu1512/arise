"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function CreateSquadForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/squads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(body.error ?? "Couldn't create the squad.");
      setBusy(false);
      return;
    }
    router.push(`/squads/${body.id}`);
  }
  return (
    <form onSubmit={create} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="squad-name" className="sr-only">
        Squad name
      </label>
      <input
        id="squad-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={40}
        placeholder="Squad name, e.g. Morning Lifters"
        className="min-w-0 flex-1 rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
      />
      <Button type="submit" disabled={busy || name.trim().length < 2}>
        Create squad
      </Button>
      {error && <p className="font-body text-body-sm text-crimson-500 sm:basis-full">{error}</p>}
    </form>
  );
}
