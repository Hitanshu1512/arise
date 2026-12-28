"use client";

import type React from "react";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { timeAgo } from "./timeAgo";
import { IconBolt, IconCheck, IconDumbbell, IconShield, IconTrophy } from "@/components/ui/icons";

export interface FeedItem {
  id: string;
  username: string;
  isMine: boolean;
  type: string;
  text: string;
  createdAt: string | Date;
  kudosCount: number;
  kudosGiven: boolean;
}

const ICON: Record<string, { glyph: React.ReactNode; color: string }> = {
  WORKOUT_COMPLETED: { glyph: <IconDumbbell size={18} />, color: "#7C5CFF" },
  PERSONAL_RECORD: { glyph: <IconTrophy size={18} />, color: "#E8B04B" },
  LEVEL_UP: { glyph: <IconBolt size={18} />, color: "#E8B04B" },
  RANK_UP: { glyph: <IconShield size={18} />, color: "#38BDF8" },
  ACHIEVEMENT_UNLOCKED: { glyph: <IconShield size={18} />, color: "#4ADE80" },
  QUEST_COMPLETED: { glyph: <IconCheck size={18} />, color: "#4ADE80" },
};

function Kudos({ item }: { item: FeedItem }) {
  const [given, setGiven] = useState(item.kudosGiven);
  const [count, setCount] = useState(item.kudosCount);
  const [busy, setBusy] = useState(false);
  if (item.isMine) {
    return count > 0 ? <span className="font-body text-caption text-mist-400">👏 {count}</span> : null;
  }
  async function toggle() {
    setBusy(true);
    const res = await fetch(`/api/social/events/${item.id}/kudos`, { method: given ? "DELETE" : "PUT" });
    if (res.ok) {
      const body = await res.json();
      setGiven(!given);
      setCount(body.kudosCount);
    }
    setBusy(false);
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={given}
      className={`rounded-button border px-3 py-1 font-body text-caption transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 ${
        given ? "border-gold-500 bg-gold-500/15 text-gold-500 shadow-[0_0_14px_-4px_rgba(232,176,75,0.8)]" : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-gold-500/50 hover:text-mist-100"
      }`}
    >
      👏 {given ? "Kudos given" : "Give kudos"}
      {count > 0 ? ` · ${count}` : ""}
    </button>
  );
}

export function FeedList({ items, emptyTitle, emptyDescription }: { items: FeedItem[]; emptyTitle: string; emptyDescription?: string }) {
  if (items.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <ul className="flex flex-col gap-3" data-testid="feed">
      {items.map((item) => {
        const icon = ICON[item.type] ?? ICON.WORKOUT_COMPLETED!;
        return (
          <li key={item.id} className="glass spotlight flex gap-4 rounded-card p-4" data-testid="feed-item">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-body-sm"
              style={{ color: icon.color, borderColor: `${icon.color}66`, background: `${icon.color}14`, boxShadow: `0 0 16px -6px ${icon.color}` }}
            >
              {icon.glyph}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="font-body text-body-sm text-mist-100">
                {item.isMine ? (
                  <span className="font-semibold">You</span>
                ) : (
                  <Link href={`/u/${encodeURIComponent(item.username)}`} className="font-semibold hover:text-ion-500">
                    {item.username}
                  </Link>
                )}{" "}
                <span className="text-mist-400">· {timeAgo(item.createdAt)}</span>
              </p>
              <p className="font-body text-body-md text-mist-100">{item.text}</p>
              <div>
                <Kudos item={item} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
