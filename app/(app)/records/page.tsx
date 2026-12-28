import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listPersonalRecordsForUser } from "@/services/personalRecordService";
import { EmptyState } from "@/components/shared/EmptyState";
import { prMetricLabel, formatPRValue } from "@/lib/format";
import { formatDate } from "@/lib/datetime";
import { getUserTimezone, getWeightUnit } from "@/services/characterService";
import { PageHeader } from "@/components/ui/page-header";
import { IconTrophy } from "@/components/ui/icons";

export default async function RecordsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [records, timeZone, unit] = await Promise.all([listPersonalRecordsForUser(userId), getUserTimezone(userId), getWeightUnit(userId)]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader icon={<IconTrophy size={24} />} title="Personal Records" subtitle="Your best weight, reps, volume and estimated max for each exercise." />

      {records.length === 0 ? (
        <EmptyState
          title="No personal records yet"
          description="Complete a workout with logged weight or reps and your first records will show up here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {records.map((pr) => (
            <div
              key={`${pr.exerciseId}-${pr.metricType}`}
              className="flex items-center justify-between glass spotlight rounded-card p-4"
            >
              <span aria-hidden="true" className={`mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-button ${pr.currentIsBaseline ? "bg-white/[0.04] text-mist-400" : "bg-gold-500/10 text-gold-500"}`}>
                <IconTrophy size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-body-md font-medium text-mist-100">{pr.exerciseName}</p>
                <p className="font-body text-caption text-mist-400">
                  {prMetricLabel(pr.metricType)}
                  {pr.currentIsBaseline && <span className="text-mist-600"> · Baseline</span>}
                </p>
              </div>
              <div className="text-right">
                <p className={`font-data text-data-md ${pr.currentIsBaseline ? "text-mist-100" : "text-gold-500"}`}>
                  {formatPRValue(pr.metricType, pr.currentValue, unit)}
                </p>
                <p className="font-body text-caption text-mist-400">
                  {formatDate(pr.currentAchievedAt, timeZone)}
                </p>
                {pr.previousValue != null && (
                  <p className="font-body text-caption text-mist-600">
                    prev. {formatPRValue(pr.metricType, pr.previousValue, unit)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
