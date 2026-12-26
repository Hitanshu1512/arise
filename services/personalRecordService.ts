import { db } from "@/lib/db";

export interface PRSummary {
  exerciseId: string;
  exerciseName: string;
  metricType: string;
  currentValue: number;
  currentAchievedAt: Date;
  currentSessionId: string;
  currentIsBaseline: boolean; // no improvement yet — the first value logged is still the record
  previousValue: number | null;
  previousAchievedAt: Date | null;
}

/**
 * "Current" PR per (exercise, metric) is just the latest row — the
 * append-only design means we never update in place, so grouping by
 * recency gives us current + previous for free. Grouped in application
 * code rather than raw SQL, which is simpler to read/maintain and fine at
 * the data volume a single user's PR history will realistically reach.
 */
export async function listPersonalRecordsForUser(userId: string): Promise<PRSummary[]> {
  const records = await db.personalRecord.findMany({
    where: { userId },
    include: { exercise: true },
    orderBy: { achievedAt: "desc" },
  });

  const grouped = new Map<string, typeof records>();
  for (const record of records) {
    const key = `${record.exerciseId}:${record.metricType}`;
    const existing = grouped.get(key) ?? [];
    existing.push(record);
    grouped.set(key, existing);
  }

  const summaries: PRSummary[] = [];
  for (const group of grouped.values()) {
    // Already sorted by achievedAt desc from the query above.
    const current = group[0];
    const previous = group[1];
    if (!current) continue;

    summaries.push({
      exerciseId: current.exerciseId,
      exerciseName: current.exercise.name,
      metricType: current.metricType,
      currentValue: current.value,
      currentAchievedAt: current.achievedAt,
      currentSessionId: current.sessionId,
      currentIsBaseline: current.isBaseline,
      previousValue: previous?.value ?? null,
      previousAchievedAt: previous?.achievedAt ?? null,
    });
  }

  return summaries.sort((a, b) => a.exerciseName.localeCompare(b.exerciseName));
}

/** PRs achieved specifically within one session — for the session summary
 * view, whether viewed right after completion or later from history. */
export async function getPersonalRecordsForSession(userId: string, sessionId: string) {
  const records = await db.personalRecord.findMany({
    where: { userId, sessionId },
    include: { exercise: true },
  });

  return records.map((r) => ({
    exerciseId: r.exerciseId,
    exerciseName: r.exercise.name,
    metricType: r.metricType,
    value: r.value,
    isBaseline: r.isBaseline,
  }));
}

/** Most recently achieved records, across all exercises/metrics — for the
 * dashboard's recent-activity feed. Unlike listPersonalRecordsForUser
 * (grouped to current+previous per exercise/metric), this is a flat
 * recency-ordered feed, so it can show multiple recent PRs for the same
 * exercise if that's genuinely what happened. */
export async function listRecentPersonalRecords(userId: string, limit: number) {
  // Improvements only — a first-ever value is a starting point, not a PR.
  const records = await db.personalRecord.findMany({
    where: { userId, isBaseline: false },
    include: { exercise: true },
    orderBy: { achievedAt: "desc" },
    take: limit,
  });

  return records.map((r) => ({
    exerciseId: r.exerciseId,
    exerciseName: r.exercise.name,
    metricType: r.metricType,
    value: r.value,
    achievedAt: r.achievedAt,
  }));
}
