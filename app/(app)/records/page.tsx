import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listPersonalRecordsForUser } from "@/services/personalRecordService";
import { EmptyState } from "@/components/shared/EmptyState";
import { prMetricLabel, formatPRValue } from "@/lib/format";
import { formatDate } from "@/lib/datetime";
import { getUserTimezone } from "@/services/characterService";

export default async function RecordsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [records, timeZone] = await Promise.all([listPersonalRecordsForUser(userId), getUserTimezone(userId)]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-display-lg text-mist-100">Personal Records</h1>

      {records.length === 0 ? (
        <EmptyState
          title="No personal records yet"
          description="Complete a workout with logged weight or reps and your first records will show up here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {records.map((pr) => (
            <div
              key={`${pr.exerciseId}-${pr.metricType}`}
              className="flex items-center justify-between rounded-card border border-void-700 bg-void-900 p-4"
            >
              <div>
                <p className="font-body text-body-md font-medium text-mist-100">{pr.exerciseName}</p>
                <p className="font-body text-caption text-mist-400">
                  {prMetricLabel(pr.metricType)}
                  {pr.currentIsBaseline && <span className="text-mist-600"> · Baseline</span>}
                </p>
              </div>
              <div className="text-right">
                <p className={`font-data text-data-md ${pr.currentIsBaseline ? "text-mist-100" : "text-gold-500"}`}>
                  {formatPRValue(pr.metricType, pr.currentValue)}
                </p>
                <p className="font-body text-caption text-mist-400">
                  {formatDate(pr.currentAchievedAt, timeZone)}
                </p>
                {pr.previousValue != null && (
                  <p className="font-body text-caption text-mist-600">
                    prev. {formatPRValue(pr.metricType, pr.previousValue)}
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
