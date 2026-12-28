"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function IncomingRequestActions({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function respond(accept: boolean) {
    setBusy(true);
    await fetch(`/api/social/requests/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accept }) });
    router.refresh();
  }
  return (
    <div className="flex gap-2">
      <Button size="sm" onClick={() => respond(true)} disabled={busy}>
        Accept
      </Button>
      <Button size="sm" variant="ghost" onClick={() => respond(false)} disabled={busy}>
        Decline
      </Button>
    </div>
  );
}

export function CancelRequestButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch(`/api/social/requests/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      Cancel
    </Button>
  );
}

export function RemoveFriendButton({ username }: { username: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!confirming) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
        Remove
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="font-body text-caption text-mist-400">Remove {username}?</span>
      <Button
        size="sm"
        variant="destructive"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await fetch(`/api/social/friends/${encodeURIComponent(username)}`, { method: "DELETE" });
          router.refresh();
        }}
      >
        Remove
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
        Keep
      </Button>
    </div>
  );
}
