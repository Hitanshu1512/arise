import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listSessionsForUser, computeSessionSummary } from "@/services/sessionService";
import { getWorkoutXPForSessions } from "@/services/progressionService";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDuration } from "@/lib/format";
import { formatDate } from "@/lib/datetime";
import { getUserTimezone } from "@/services/characterService";

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const sessions = await listSessionsForUser(userId, "COMPLETED");
  const [xpBySessionId, timeZone] = await Promise.all([
    getWorkoutXPForSessions(userId, sessions.map((s) => s.id)),
    getUserTimezone(userId),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-display-lg text-mist-100">Workout History</h1>

      {sessions.length === 0 ? (
        <EmptyState
          title="No completed workouts yet"
          description="Finish a workout session and it'll show up here."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {sessions.map((s) => {
            const summary = computeSessionSummary(s);
            const xpEarned = xpBySessionId.get(s.id) ?? 0;
            return (
              <li key={s.id}>
                <Link
                  href={`/sessions/${s.id}`}
                  className="flex items-center justify-between rounded-card border border-void-700 bg-void-900 p-4 shadow-[inset_0_1px_0_0_rgba(241,243,248,0.08)] transition-colors hover:border-ion-500/40"
                >
                  <div>
                    <p className="font-body text-body-md font-medium text-mist-100">{s.workoutName}</p>
                    <p className="font-body text-body-sm text-mist-400">
                      {s.completedAt ? formatDate(s.completedAt, timeZone, "weekdayDate") : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-data text-body-sm text-mist-400">
                      {summary.totalSets} {summary.totalSets === 1 ? "set" : "sets"} · {formatDuration(summary.durationSeconds)}
                    </p>
                    <p className="font-data text-caption text-gold-500">+{xpEarned} XP</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
