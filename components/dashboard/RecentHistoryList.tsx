import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDuration } from "@/lib/format";
import { formatDate } from "@/lib/datetime";
import { IconClock } from "@/components/ui/icons";

interface RecentHistoryItem {
  id: string;
  workoutName: string;
  completedAt: Date | null;
  totalSets: number;
  durationSeconds: number | null;
}

export function RecentHistoryList({ sessions, timeZone }: { sessions: RecentHistoryItem[]; timeZone: string }) {
  if (sessions.length === 0) {
    return <EmptyState title="No workout history yet" description="Completed sessions will show up here." />;
  }

  return (
    <div className="flex flex-col gap-2">
      {sessions.map((s) => (
        <Link
          key={s.id}
          href={`/sessions/${s.id}`}
          className="glass spotlight flex items-center gap-3 rounded-card p-3"
        >
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-white/[0.04] text-mist-400">
            <IconClock size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-body text-body-sm font-medium text-mist-100">{s.workoutName}</p>
            <p className="font-body text-caption text-mist-400">
              {s.completedAt ? formatDate(s.completedAt, timeZone, "weekdayDate") : ""}
            </p>
          </div>
          <p className="font-data text-caption text-mist-400">
            {s.totalSets} {s.totalSets === 1 ? "set" : "sets"} · {formatDuration(s.durationSeconds)}
          </p>
        </Link>
      ))}
    </div>
  );
}
