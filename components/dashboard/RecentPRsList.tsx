import { EmptyState } from "@/components/shared/EmptyState";
import { IconTrophy } from "@/components/ui/icons";
import { prMetricLabel, formatPRValue } from "@/lib/format";
import type { WeightUnit } from "@/lib/units";

interface RecentPR {
  exerciseId: string;
  exerciseName: string;
  metricType: string;
  value: number;
  achievedAt: Date;
}

export function RecentPRsList({ records, unit = "KG" }: { records: RecentPR[]; unit?: WeightUnit }) {
  if (records.length === 0) {
    return <EmptyState title="No records yet" description="Personal records appear as you log heavier or longer sets." />;
  }

  return (
    <div className="flex flex-col gap-2">
      {records.map((pr, i) => (
        <div key={`${pr.exerciseId}-${pr.metricType}-${i}`} className="glass spotlight flex items-center gap-3 rounded-card p-3">
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-gold-500/10 text-gold-500">
            <IconTrophy size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-body text-body-sm font-medium text-mist-100">{pr.exerciseName}</p>
            <p className="font-body text-caption text-mist-400">{prMetricLabel(pr.metricType)}</p>
          </div>
          <p className="shrink-0 font-data text-body-md text-gold-500">{formatPRValue(pr.metricType, pr.value, unit)}</p>
        </div>
      ))}
    </div>
  );
}
