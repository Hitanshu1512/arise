"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(url: string, method: string, after?: string) {
    setBusy(true);
    setError(null);
    const res = await fetch(url, { method });
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? "Something went wrong.");
      setBusy(false);
      return;
    }
    if (after) router.push(after);
    router.refresh();
    setBusy(false);
  }
  return { busy, error, run };
}

export function JoinSquadButton({ code }: { code: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const res = await fetch("/api/squads/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
          const body = await res.json().catch(() => ({}));
          if (!res.ok) {
            setError(body.error ?? "Couldn't join.");
            setBusy(false);
            return;
          }
          router.push(`/squads/${body.id}`);
        }}
      >
        Join squad
      </Button>
      {error && <p className="font-body text-body-sm text-crimson-500">{error}</p>}
    </div>
  );
}

/** Leave, or (owner) delete — each asks once before acting. */
export function LeaveOrDeleteSquad({ squadId, isOwner, memberCount }: { squadId: string; isOwner: boolean; memberCount: number }) {
  const { busy, error, run } = useAction();
  const [confirm, setConfirm] = useState<null | "leave" | "delete">(null);
  const leaveNote = isOwner
    ? memberCount > 1
      ? "You'll leave and the longest-standing member becomes the owner."
      : "You're the only member, so leaving deletes the squad."
    : "You'll stop seeing this squad's feed, and its members stop seeing yours (unless you're friends).";
  return (
    <div className="flex flex-col gap-2">
      {confirm === null && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfirm("leave")}>
            Leave squad
          </Button>
          {isOwner && (
            <Button variant="destructive" size="sm" onClick={() => setConfirm("delete")}>
              Delete squad
            </Button>
          )}
        </div>
      )}
      {confirm && (
        <div className="flex flex-col gap-2 rounded-card border border-crimson-500/50 p-3">
          <p className="font-body text-body-sm text-mist-100">
            {confirm === "leave" ? leaveNote : "This deletes the squad for everyone. Members keep their own workouts and progress. This can't be undone."}
          </p>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              size="sm"
              disabled={busy}
              onClick={() => run(confirm === "leave" ? `/api/squads/${squadId}/leave` : `/api/squads/${squadId}`, confirm === "leave" ? "POST" : "DELETE", "/squads")}
            >
              {confirm === "leave" ? "Leave" : "Delete squad"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {error && <p className="font-body text-body-sm text-crimson-500">{error}</p>}
    </div>
  );
}

export function RemoveMemberButton({ squadId, username }: { squadId: string; username: string }) {
  const { busy, run } = useAction();
  const [confirm, setConfirm] = useState(false);
  if (!confirm)
    return (
      <Button variant="ghost" size="sm" onClick={() => setConfirm(true)}>
        Remove
      </Button>
    );
  return (
    <div className="flex items-center gap-2">
      <Button variant="destructive" size="sm" disabled={busy} onClick={() => run(`/api/squads/${squadId}/members/${encodeURIComponent(username)}`, "DELETE")}>
        Remove {username}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>
        Cancel
      </Button>
    </div>
  );
}
