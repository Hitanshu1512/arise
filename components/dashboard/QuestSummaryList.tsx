import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { ProgressBar } from "@/components/ui/progress";
import { IconCheck } from "@/components/ui/icons";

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
        const done = quest.status === "COMPLETED";
        return (
          <Link
            key={quest.key}
            href="/quests"
            className="glass spotlight rounded-card p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className={`flex items-center gap-1.5 font-body text-body-sm font-medium ${done ? "text-mist-400 line-through" : "text-mist-100"}`}>
                {done && <IconCheck size={15} className="text-verdant-500" />}
                {quest.name}
              </p>
              <p className="font-data text-caption text-mist-400">
                {done ? `+${quest.xpReward} XP` : `${quest.progress}/${quest.target}`}
              </p>
            </div>
            <ProgressBar className="mt-2 h-1.5" value={quest.progress} max={quest.target} color={done ? "#4ADE80" : "#7C5CFF"} label={`${quest.name} progress`} />
          </Link>
        );
      })}
    </div>
  );
}
