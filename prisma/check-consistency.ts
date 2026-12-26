// Read-only consistency check of progression data. Changes nothing.
//   npm run db:check
// Exits with code 1 if any check fails.
import { db } from "../lib/db";
import { calculateLevelProgress, skillPointsEarned, SKILL_CONFIG } from "../config/progression";
import { validateSkillGraph } from "../services/skillEngine";

const failures: string[] = [];
const fail = (msg: string) => failures.push(msg);

async function main() {
  const characters = await db.characterProfile.findMany({ select: { userId: true, lifetimeXP: true, level: true, currentXP: true, streakCount: true, longestStreak: true } });
  const ledger = await db.xPTransaction.groupBy({ by: ["userId"], _sum: { amount: true } });
  const ledgerByUser = new Map(ledger.map((l) => [l.userId, l._sum.amount ?? 0]));

  for (const c of characters) {
    const sum = ledgerByUser.get(c.userId) ?? 0;
    if (c.lifetimeXP !== sum) fail(`user ${c.userId}: lifetimeXP ${c.lifetimeXP} != XP ledger total ${sum}`);
    const p = calculateLevelProgress(c.lifetimeXP);
    if (p.level !== c.level || p.currentXP !== c.currentXP) fail(`user ${c.userId}: level/currentXP ${c.level}/${c.currentXP} != expected ${p.level}/${p.currentXP}`);
    if (c.longestStreak < c.streakCount) fail(`user ${c.userId}: longestStreak ${c.longestStreak} < streakCount ${c.streakCount}`);
  }

  const users = await db.user.findMany({ select: { id: true, email: true, characterProfile: { select: { id: true } } } });
  for (const u of users) if (!u.characterProfile) fail(`user ${u.id}: has no character profile`);
  const emailKeys = new Map<string, number>();
  for (const u of users) emailKeys.set(u.email.toLowerCase(), (emailKeys.get(u.email.toLowerCase()) ?? 0) + 1);
  for (const [email, n] of emailKeys) if (n > 1) fail(`${n} accounts share the email ${email} (case variants)`);

  // Exactly one workout reward per completed session, none for others.
  const workoutTx = await db.xPTransaction.findMany({ where: { source: "WORKOUT_COMPLETION" }, select: { sourceId: true, amount: true, skillBonus: true } });
  for (const t of workoutTx) {
    if (t.skillBonus < 0 || t.skillBonus > t.amount) fail(`session ${t.sourceId}: skill bonus ${t.skillBonus} outside 0..${t.amount}`);
  }
  const otherBonus = await db.xPTransaction.count({ where: { source: { not: "WORKOUT_COMPLETION" }, skillBonus: { not: 0 } } });
  if (otherBonus > 0) fail(`${otherBonus} quest/achievement rewards carry a skill bonus (only workouts should)`);
  const rewarded = new Map<string, number>();
  for (const t of workoutTx) rewarded.set(t.sourceId, (rewarded.get(t.sourceId) ?? 0) + 1);
  const sessions = await db.workoutSession.findMany({ select: { id: true, status: true } });
  for (const s of sessions) {
    const n = rewarded.get(s.id) ?? 0;
    if (s.status === "COMPLETED" && n !== 1) fail(`session ${s.id}: COMPLETED with ${n} workout XP rewards`);
    if (s.status !== "COMPLETED" && n !== 0) fail(`session ${s.id}: ${s.status} but has ${n} workout XP rewards`);
  }

  // Each completed quest / unlocked achievement rewarded exactly once.
  const questTx = await db.xPTransaction.groupBy({ by: ["sourceId"], where: { source: "QUEST_COMPLETION" }, _count: true });
  const questTxBy = new Map(questTx.map((q) => [q.sourceId, q._count]));
  for (const q of await db.userQuest.findMany({ where: { status: "COMPLETED" }, select: { id: true } })) {
    if (questTxBy.get(q.id) !== 1) fail(`quest instance ${q.id}: ${questTxBy.get(q.id) ?? 0} rewards`);
  }
  const achTx = await db.xPTransaction.groupBy({ by: ["sourceId"], where: { source: "ACHIEVEMENT_UNLOCK" }, _count: true });
  const achTxBy = new Map(achTx.map((a) => [a.sourceId, a._count]));
  for (const a of await db.userAchievement.findMany({ where: { unlockedAt: { not: null } }, select: { id: true } })) {
    if (achTxBy.get(a.id) !== 1) fail(`achievement ${a.id}: ${achTxBy.get(a.id) ?? 0} rewards`);
  }

  // Quest instances for the same quest never overlap in time.
  const instances = await db.userQuest.findMany({ orderBy: [{ userId: "asc" }, { questDefinitionId: "asc" }, { periodStart: "asc" }] });
  for (let i = 1; i < instances.length; i++) {
    const a = instances[i - 1]!, b = instances[i]!;
    if (a.userId === b.userId && a.questDefinitionId === b.questDefinitionId && b.periodStart < a.periodEnd) {
      fail(`quest ${b.questDefinitionId} for user ${b.userId}: overlapping instances ${a.id} / ${b.id}`);
    }
  }

  // Exactly one baseline per (user, exercise, metric), and it's the earliest.
  const prs = await db.personalRecord.findMany({ orderBy: [{ achievedAt: "asc" }, { id: "asc" }] });
  const groups = new Map<string, typeof prs>();
  for (const pr of prs) {
    const k = `${pr.userId}|${pr.exerciseId}|${pr.metricType}`;
    groups.set(k, [...(groups.get(k) ?? []), pr]);
  }
  for (const [k, rows] of groups) {
    const baselineCount = rows.filter((r) => r.isBaseline).length;
    if (baselineCount !== 1 || !rows[0]!.isBaseline) fail(`PR group ${k}: ${baselineCount} baselines (expected exactly 1, the earliest)`);
    for (let i = 1; i < rows.length; i++) if (rows[i]!.value <= rows[i - 1]!.value) fail(`PR group ${k}: record ${rows[i]!.id} does not improve on the previous one`);
  }

  // Skill trees: the seeded graph is well formed, and every user's unlocks
  // respect prerequisites, never overspend points, and the equipped title
  // was earned.
  const skillNodes = await db.skillNode.findMany();
  for (const e of validateSkillGraph(skillNodes)) fail(`skill graph: ${e}`);
  const nodeById = new Map(skillNodes.map((n) => [n.id, n]));
  const userSkills = await db.userSkill.findMany();
  const skillsByUser = new Map<string, typeof userSkills>();
  for (const us of userSkills) skillsByUser.set(us.userId, [...(skillsByUser.get(us.userId) ?? []), us]);
  const profiles = await db.characterProfile.findMany({ select: { userId: true, level: true, title: true } });
  for (const c of profiles) {
    const rows = skillsByUser.get(c.userId) ?? [];
    const spent = rows.reduce((s, r) => s + r.pointsSpent, 0);
    if (spent > skillPointsEarned(c.level)) fail(`user ${c.userId}: spent ${spent} skill points, earned ${skillPointsEarned(c.level)}`);
    const keys = new Set(rows.map((r) => nodeById.get(r.skillNodeId)?.key));
    for (const r of rows) {
      const node = nodeById.get(r.skillNodeId);
      for (const p of node?.prerequisiteKeys ?? []) if (!keys.has(p)) fail(`user ${c.userId}: ${node?.key} unlocked without ${p}`);
    }
    const titles = new Set([SKILL_CONFIG.DEFAULT_TITLE, ...rows.map((r) => nodeById.get(r.skillNodeId)?.titleReward)]);
    if (!titles.has(c.title)) fail(`user ${c.userId}: title "${c.title}" was not earned`);
  }

  console.log(`Checked ${characters.length} characters, ${sessions.length} sessions, ${prs.length} personal records, ${instances.length} quest instances, ${userSkills.length} unlocked skills.`);
  if (failures.length) {
    console.log(`${failures.length} problem(s):\n - ${failures.join("\n - ")}`);
    process.exit(1);
  }
  console.log("All consistency checks passed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
