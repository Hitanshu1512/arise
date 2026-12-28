"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AddFriendButton({ username, inviteCode, label = "Send friend request" }: { username?: string; inviteCode?: string; label?: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  async function send() {
    setState("busy");
    const res = await fetch("/api/social/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, inviteCode }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setState("error");
      setMessage(body.error ?? "Couldn't send the request.");
      return;
    }
    setState("done");
    setMessage(
      body.status === "accepted" || body.status === "already_friends"
        ? `You and ${body.username} are friends.`
        : `Request sent to ${body.username}. They'll see it on their Friends page.`
    );
    router.refresh();
  }
  return (
    <div className="flex flex-col gap-2">
      {state !== "done" && (
        <Button size="lg" onClick={send} disabled={state === "busy"}>
          {label}
        </Button>
      )}
      {message && <p className={`font-body text-body-sm ${state === "error" ? "text-crimson-500" : "text-verdant-500"}`} role="status">{message}</p>}
    </div>
  );
}
