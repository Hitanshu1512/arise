"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Result = { username: string; state: "self" | "friends" | "request_sent" | "request_received" | "none" };

export function FriendSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/social/search?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) setResults(await res.json());
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  async function add(username: string) {
    const res = await fetch("/api/social/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(body.error ?? "Couldn't send the request.");
      return;
    }
    setMessage(body.status === "accepted" ? `You and ${username} are now friends.` : `Request sent to ${username}.`);
    setResults((rs) => rs.map((r) => (r.username === username ? { ...r, state: body.status === "accepted" ? "friends" : "request_sent" } : r)));
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="friend-search" className="font-body text-body-sm text-mist-400">
        Find people by username
      </label>
      <input
        id="friend-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Start typing a username"
        autoComplete="off"
        className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
      />
      {message && <p className="font-body text-body-sm text-verdant-500" role="status">{message}</p>}
      {results.length > 0 && (
        <ul className="flex flex-col divide-y divide-void-700 rounded-card border border-void-700" data-testid="search-results">
          {results.map((r) => (
            <li key={r.username} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="font-body text-body-md text-mist-100">{r.username}</span>
              {r.state === "none" && (
                <Button size="sm" onClick={() => add(r.username)}>
                  Add friend
                </Button>
              )}
              {r.state === "request_received" && (
                <Button size="sm" onClick={() => add(r.username)}>
                  Accept request
                </Button>
              )}
              {r.state === "request_sent" && <span className="font-body text-caption text-mist-400">Request sent</span>}
              {r.state === "friends" && (
                <Link href={`/u/${encodeURIComponent(r.username)}`} className="font-body text-caption text-ion-500">
                  Friends · view profile
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
      {q.trim().length >= 2 && results.length === 0 && <p className="font-body text-body-sm text-mist-400">No usernames start with that.</p>}
    </div>
  );
}
