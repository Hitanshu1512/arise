import { EmptyState } from "@/components/shared/EmptyState";
import { prMetricLabel, formatPRValue } from "@/lib/format";

interface RecentPR {
  exerciseId: string;
  exerciseName: string;
  metricType: string;
  value: number;
  achievedAt: Date;
}

export function RecentPRsList({ records }: { records: RecentPR[] }) {
  if (records.length === 0) {
    return <EmptyState title="No records yet" description="Personal records appear as you log heavier or longer sets." />;
  }

  return (
    <div className="flex flex-col gap-2">
      {records.map((pr, i) => (
        <div key={`${pr.exerciseId}-${pr.metricType}-${i}`} className="flex items-center justify-between rounded-card border border-void-700 bg-void-900 p-3">
          <div>
            <p className="font-body text-body-sm font-medium text-mist-100">{pr.exerciseName}</p>
            <p className="font-body text-caption text-mist-400">{prMetricLabel(pr.metricType)}</p>
          </div>
          <p className="font-data text-body-sm text-gold-500">{formatPRValue(pr.metricType, pr.value)}</p>
        </div>
      ))}
    </div>
  );
}
