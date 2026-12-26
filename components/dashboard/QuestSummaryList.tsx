import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";

interface QuestSummaryItem {
  key: string;
  name: string;
  progress: number;
  target: number;
  xpReward: number;
  status?: string;
}

// Compact — 2-3 rows, progress bar only, no description/period badge (that
// detail lives on the full /quests page). Per the design instruction not to
// overwhelm the dashboard, this is deliberately terser than the quests page.
export function QuestSummaryList({ quests, emptyTitle = "No active quests" }: { quests: QuestSummaryItem[]; emptyTitle?: string }) {
  if (quests.length === 0) {
    return <EmptyState title={emptyTitle} description="Quests refresh daily and weekly." />;
  }

  return (
    <div className="flex flex-col gap-2">
      {quests.map((quest) => {
        const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
        const done = quest.status === "COMPLETED";
        return (
          <Link
            key={quest.key}
            href="/quests"
            className="rounded-card border border-void-700 bg-void-900 p-3 transition-colors hover:border-ion-500/40"
          >
            <div className="flex items-center justify-between gap-2">
              <p className={`font-body text-body-sm font-medium ${done ? "text-mist-400 line-through" : "text-mist-100"}`}>
                {done ? "✓ " : ""}
                {quest.name}
              </p>
              <p className="font-data text-caption text-mist-400">
                {done ? `+${quest.xpReward} XP` : `${quest.progress}/${quest.target}`}
              </p>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-void-800">
              <div className={`h-full rounded-full ${done ? "bg-verdant-500" : "bg-ion-500"}`} style={{ width: `${pct}%` }} />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
