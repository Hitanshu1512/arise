import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDuration } from "@/lib/format";
import { formatDate } from "@/lib/datetime";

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
          className="flex items-center justify-between rounded-card border border-void-700 bg-void-900 p-3 transition-colors hover:border-ion-500/40"
        >
          <div>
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
