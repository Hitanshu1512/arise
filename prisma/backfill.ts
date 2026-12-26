// One-off, idempotent data backfill for the PR-baseline + email changes.
// Run once after `prisma migrate dev`:   npm run db:backfill
// Safe to re-run. It never deletes rows and never changes XP, levels,
// stats, streaks, quests or achievements already awarded.
import { db } from "../lib/db";

async function main() {
  // 1. Mark the earliest record per (user, exercise, metric) as the baseline.
  //    Records created by the new code are flagged at creation; this covers
  //    rows created before the column existed.
  const baselines = await db.$executeRaw`
    UPDATE "PersonalRecord" pr SET "isBaseline" = true
    FROM (
      SELECT DISTINCT ON ("userId", "exerciseId", "metricType") id
      FROM "PersonalRecord"
      ORDER BY "userId", "exerciseId", "metricType", "achievedAt" ASC, id ASC
    ) first
    WHERE pr.id = first.id AND pr."isBaseline" = false`;
  console.log(`Personal records marked as baseline: ${baselines}`);

  // 2. Store every email in normalized (trimmed, lowercase) form — unless
  //    that would collide with another account, which is reported instead
  //    of being merged or changed.
  const users = await db.user.findMany({ select: { id: true, email: true } });
  const owners = new Map<string, string[]>();
  for (const u of users) {
    const key = u.email.trim().toLowerCase();
    owners.set(key, [...(owners.get(key) ?? []), u.id]);
  }
  let normalized = 0;
  const conflicts: string[] = [];
  for (const u of users) {
    const key = u.email.trim().toLowerCase();
    if (key === u.email) continue;
    if ((owners.get(key) ?? []).length > 1) {
      conflicts.push(u.email);
      continue;
    }
    await db.user.update({ where: { id: u.id }, data: { email: key } });
    normalized++;
  }
  console.log(`Emails normalized: ${normalized}`);
  if (conflicts.length) {
    console.log(`Left unchanged (another account already uses the same address in a different case): ${conflicts.join(", ")}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
