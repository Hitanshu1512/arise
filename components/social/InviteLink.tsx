"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Shows a personal invite link. Anyone who opens it (and signs in) can send
// you a friend request; "New link" stops the old one working.
export function InviteLink({ endpoint, pathPrefix, resetLabel = "New link", canReset = true, initialCode }: {
  endpoint: string; // GET returns { code }, POST { reset: true } returns a new one
  pathPrefix: string; // e.g. "/invite/"
  resetLabel?: string;
  canReset?: boolean;
  initialCode?: string;
}) {
  const [code, setCode] = useState<string | null>(initialCode ?? null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (code) return;
    fetch(endpoint).then(async (r) => r.ok && setCode((await r.json()).code));
  }, [code, endpoint]);
  const url = code ? `${typeof window === "undefined" ? "" : window.location.origin}${pathPrefix}${code}` : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  async function reset() {
    const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reset: true }) });
    if (r.ok) setCode((await r.json()).code);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          readOnly
          value={url || "Creating link…"}
          aria-label="Invite link"
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 rounded-button border border-void-700 bg-void-950 px-3 py-2 font-data text-caption text-mist-100"
          data-testid="invite-url"
        />
        <div className="flex gap-2">
          <Button size="md" onClick={copy} disabled={!code}>
            {copied ? "Copied" : "Copy link"}
          </Button>
          {canReset && (
            <Button size="md" variant="secondary" onClick={reset} disabled={!code}>
              {resetLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
