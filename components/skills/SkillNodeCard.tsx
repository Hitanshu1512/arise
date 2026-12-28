"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SkillBlocker, SkillNodeStatus } from "@/services/skillEngine";

export interface SkillNodeCardProps {
  nodeKey: string;
  name: string;
  description: string;
  cost: number;
  titleReward: string;
  xpBonusPercent: number;
  status: SkillNodeStatus;
  blockers: SkillBlocker[];
  statName: string;
  nodeNames: Record<string, string>;
}

function describeBlocker(b: SkillBlocker, statName: string, nodeNames: Record<string, string>): string {
  switch (b.kind) {
    case "PREREQUISITE":
      return `Unlock ${b.keys.map((k) => nodeNames[k] ?? k).join(" and ")} first`;
    case "STAT":
      return `${statName} ${b.current} / ${b.required}`;
    case "LEVEL":
      return `Reach level ${b.required} (now ${b.current})`;
    case "POINTS":
      return `Needs ${b.required} skill point${b.required === 1 ? "" : "s"} (you have ${b.available})`;
  }
}

export function SkillNodeCard({ nodeKey, name, description, cost, titleReward, xpBonusPercent, status, blockers, statName, nodeNames }: SkillNodeCardProps) {
  const router = useRouter();
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUnlock() {
    const points = `${cost} skill point${cost === 1 ? "" : "s"}`;
    if (!window.confirm(`Unlock ${name} for ${points}? Spent points can't be refunded.`)) return;

    setIsUnlocking(true);
    setError(null);
    const res = await fetch("/api/skills/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodeKey }),
    });
    setIsUnlocking(false);

    if (!res.ok) {
      setError(res.status === 409 ? "Requirements changed. Refresh and try again." : "Couldn't unlock this skill. Try again.");
      router.refresh();
      return;
    }
    router.refresh();
  }

  return (
    <div
      data-skill={nodeKey}
      data-status={status}
      className={cn(
        "glass spotlight flex flex-col gap-2 rounded-card p-3.5",
        status === "UNLOCKED" && "!border-gold-500/50 shadow-[0_0_24px_-10px_rgba(232,176,75,0.75)]",
        status === "AVAILABLE" && "!border-ion-500/60 shadow-[0_0_24px_-10px_rgba(124,92,255,0.9)]",
        status === "LOCKED" && "opacity-70"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={cn("font-body text-body-md font-medium", status === "UNLOCKED" ? "text-gold-500" : "text-mist-100")}>{name}</p>
        {status === "UNLOCKED" ? (
          <Badge variant="gold">Unlocked</Badge>
        ) : (
          <Badge variant={status === "AVAILABLE" ? "ion" : "neutral"}>
            {cost} pt{cost === 1 ? "" : "s"}
          </Badge>
        )}
      </div>
      <p className="font-body text-body-sm text-mist-400">{description}</p>
      <p className="font-body text-caption text-mist-400">
        Title: <span className="text-mist-100">{titleReward}</span>
      </p>
      {xpBonusPercent > 0 && (
        <p className="font-body text-caption text-mist-400">
          Bonus: <span className="text-ion-500">+{xpBonusPercent}% XP from {statName} training</span>
        </p>
      )}

      {status === "AVAILABLE" && (
        <Button type="button" size="sm" onClick={handleUnlock} disabled={isUnlocking}>
          {isUnlocking ? "Unlocking..." : `Unlock · ${cost} pt${cost === 1 ? "" : "s"}`}
        </Button>
      )}

      {status === "LOCKED" && blockers.length > 0 && (
        <ul className="flex flex-col gap-0.5">
          {blockers.map((b) => (
            <li key={b.kind} className="font-data text-caption text-mist-600">
              {describeBlocker(b, statName, nodeNames)}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="font-body text-caption text-crimson-500">{error}</p>}
    </div>
  );
}
