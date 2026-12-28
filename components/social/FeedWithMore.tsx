"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FeedList, type FeedItem } from "./FeedList";

// The first page comes from the server; older pages load on request.
export function FeedWithMore({ initial, pageSize }: { initial: FeedItem[]; pageSize: number }) {
  const [items, setItems] = useState(initial);
  const [more, setMore] = useState(initial.length === pageSize);
  const [loading, setLoading] = useState(false);
  async function loadOlder() {
    const last = items[items.length - 1];
    if (!last) return;
    setLoading(true);
    const res = await fetch(`/api/social/feed?before=${encodeURIComponent(new Date(last.createdAt).toISOString())}`);
    if (res.ok) {
      const next: FeedItem[] = await res.json();
      setItems((cur) => [...cur, ...next.filter((n) => !cur.some((c) => c.id === n.id))]);
      setMore(next.length === pageSize);
    }
    setLoading(false);
  }
  return (
    <div className="flex flex-col gap-4">
      <FeedList
        items={items}
        emptyTitle="Nothing here yet"
        emptyDescription="Finish a workout or add a friend — shared activity shows up here."
      />
      {more && (
        <Button variant="secondary" onClick={loadOlder} disabled={loading} className="self-center">
          {loading ? "Loading…" : "Load older"}
        </Button>
      )}
    </div>
  );
}
