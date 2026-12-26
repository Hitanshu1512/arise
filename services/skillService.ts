import { db } from "@/lib/db";
import { SKILL_CONFIG, skillPointsEarned, skillXpBonusPercent } from "@/config/progression";
import {
  getEquippableTitles,
  getSkillBlockers,
  getSkillNodeStatus,
  getSkillPointsAvailable,
  type SkillBlocker,
  type SkillNodeStatus,
} from "@/services/skillEngine";

export interface SkillNodeView {
  key: string;
  name: string;
  description: string;
  tier: number;
  position: number;
  cost: number;
  requiredStatValue: number;
  requiredLevel: number;
  prerequisiteKeys: string[];
  prerequisiteNames: string[];
  titleReward: string;
  xpBonusPercent: number; // bonus workout XP for this tree's stat once unlocked
  status: SkillNodeStatus;
  blockers: SkillBlocker[];
  unlockedAt: Date | null;
}

export interface SkillTreeView {
  key: string;
  name: string;
  description: string;
  statKey: string;
  statName: string;
  statValue: number;
  nodes: SkillNodeView[];
  unlockedCount: number;
  xpBonusPercent: number; // current bonus from this tree's unlocked skills
}

export interface SkillOverview {
  level: number;
  pointsEarned: number;
  pointsSpent: number;
  pointsAvailable: number;
  currentTitle: string;
  equippableTitles: string[];
  trees: SkillTreeView[];
}

/** Everything the Skills page needs, with each node's status and the
 * reasons it's locked worked out by the same rules the unlock API uses. */
export async function getSkillOverview(userId: string): Promise<SkillOverview | null> {
  const character = await db.characterProfile.findUnique({
    where: { userId },
    include: { stats: { include: { stat: true } } },
  });
  if (!character) return null;

  const [trees, unlocked] = await Promise.all([
    db.skillTree.findMany({
      orderBy: { order: "asc" },
      include: { nodes: { orderBy: [{ tier: "asc" }, { position: "asc" }] } },
    }),
    db.userSkill.findMany({ where: { userId }, include: { skillNode: true } }),
  ]);

  const unlockedKeys = new Set(unlocked.map((u) => u.skillNode.key));
  const unlockedAtByKey = new Map(unlocked.map((u) => [u.skillNode.key, u.unlockedAt]));
  const pointsEarned = skillPointsEarned(character.level);
  const pointsSpent = unlocked.reduce((sum, u) => sum + u.pointsSpent, 0);
  const pointsAvailable = getSkillPointsAvailable(pointsEarned, pointsSpent);
  const statByKey = new Map(character.stats.map((s) => [s.stat.key, s]));
  const nodeNameByKey = new Map(trees.flatMap((t) => t.nodes.map((n) => [n.key, n.name] as const)));

  const treeViews: SkillTreeView[] = trees.map((tree) => {
    const stat = statByKey.get(tree.statKey);
    const statValue = stat?.value ?? 0;
    const ctx = { unlockedKeys, statValue, level: character.level, pointsAvailable };
    const nodes = tree.nodes.map((node) => {
      const status = getSkillNodeStatus(node, ctx);
      return {
        key: node.key,
        name: node.name,
        description: node.description,
        tier: node.tier,
        position: node.position,
        cost: node.cost,
        requiredStatValue: node.requiredStatValue,
        requiredLevel: node.requiredLevel,
        prerequisiteKeys: node.prerequisiteKeys,
        prerequisiteNames: node.prerequisiteKeys.map((k) => nodeNameByKey.get(k) ?? k),
        titleReward: node.titleReward,
        xpBonusPercent: skillXpBonusPercent(node.tier),
        status,
        blockers: status === "UNLOCKED" ? [] : getSkillBlockers(node, ctx),
        unlockedAt: unlockedAtByKey.get(node.key) ?? null,
      };
    });
    return {
      key: tree.key,
      name: tree.name,
      description: tree.description,
      statKey: tree.statKey,
      statName: stat?.stat.name ?? tree.statKey,
      statValue,
      nodes,
      unlockedCount: nodes.filter((n) => n.status === "UNLOCKED").length,
      xpBonusPercent: nodes.filter((n) => n.status === "UNLOCKED").reduce((sum, n) => sum + n.xpBonusPercent, 0),
    };
  });

  const titleRewardsInUnlockOrder = [...unlocked]
    .sort((a, b) => a.unlockedAt.getTime() - b.unlockedAt.getTime())
    .map((u) => u.skillNode.titleReward);

  return {
    level: character.level,
    pointsEarned,
    pointsSpent,
    pointsAvailable,
    currentTitle: character.title,
    equippableTitles: getEquippableTitles(SKILL_CONFIG.DEFAULT_TITLE, titleRewardsInUnlockOrder),
    trees: treeViews,
  };
}

/** Points available to spend — for the dashboard/profile hint. */
export async function getSkillPointsAvailableForUser(userId: string): Promise<number> {
  const character = await db.characterProfile.findUnique({ where: { userId }, select: { level: true } });
  if (!character) return 0;
  const spent = await db.userSkill.aggregate({ where: { userId }, _sum: { pointsSpent: true } });
  return getSkillPointsAvailable(skillPointsEarned(character.level), spent._sum.pointsSpent ?? 0);
}

export type UnlockSkillResult =
  | { ok: true; alreadyUnlocked: boolean; nodeKey: string; titleReward: string; pointsAvailable: number }
  | { ok: false; error: "NOT_FOUND" }
  | { ok: false; error: "NO_CHARACTER" }
  | { ok: false; error: "BLOCKED"; blockers: SkillBlocker[] };

/**
 * Spends skill points on one node. Runs in a transaction that first locks
 * the user's CharacterProfile row, so two unlock requests at the same time
 * are applied one after the other: the second sees the first one's spend
 * and can't overdraw the balance. Repeating a request for a node that's
 * already unlocked returns success without spending anything.
 */
export async function unlockSkill(userId: string, nodeKey: string): Promise<UnlockSkillResult> {
  try {
    return await db.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "CharacterProfile" WHERE "userId" = ${userId} FOR UPDATE`;
      if (locked.length === 0) return { ok: false, error: "NO_CHARACTER" } as const;

      const node = await tx.skillNode.findUnique({ where: { key: nodeKey }, include: { tree: true } });
      if (!node) return { ok: false, error: "NOT_FOUND" } as const;

      const character = await tx.characterProfile.findUniqueOrThrow({
        where: { userId },
        include: { stats: { include: { stat: true } } },
      });
      const unlocked = await tx.userSkill.findMany({ where: { userId }, include: { skillNode: { select: { key: true } } } });
      const spent = unlocked.reduce((sum, u) => sum + u.pointsSpent, 0);
      const earned = skillPointsEarned(character.level);

      if (unlocked.some((u) => u.skillNodeId === node.id)) {
        return {
          ok: true,
          alreadyUnlocked: true,
          nodeKey: node.key,
          titleReward: node.titleReward,
          pointsAvailable: getSkillPointsAvailable(earned, spent),
        } as const;
      }

      const pointsAvailable = getSkillPointsAvailable(earned, spent);
      const statValue = character.stats.find((s) => s.stat.key === node.tree.statKey)?.value ?? 0;
      const blockers = getSkillBlockers(node, {
        unlockedKeys: new Set(unlocked.map((u) => u.skillNode.key)),
        statValue,
        level: character.level,
        pointsAvailable,
      });
      if (blockers.length > 0) return { ok: false, error: "BLOCKED", blockers } as const;

      await tx.userSkill.create({ data: { userId, skillNodeId: node.id, pointsSpent: node.cost } });

      return {
        ok: true,
        alreadyUnlocked: false,
        nodeKey: node.key,
        titleReward: node.titleReward,
        pointsAvailable: pointsAvailable - node.cost,
      } as const;
    });
  } catch (err) {
    // The unique constraint is the backstop if two requests for the same
    // node slip past the row lock (e.g. a different connection setup).
    const isUnique = typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002";
    if (!isUnique) throw err;
    const node = await db.skillNode.findUnique({ where: { key: nodeKey } });
    return {
      ok: true,
      alreadyUnlocked: true,
      nodeKey,
      titleReward: node?.titleReward ?? "",
      pointsAvailable: await getSkillPointsAvailableForUser(userId),
    };
  }
}

export type EquipTitleResult = { ok: true; title: string } | { ok: false; error: "NOT_EARNED" | "NO_CHARACTER" };

/** Sets the displayed title. Only the default title or one earned from an
 * unlocked skill node is accepted. */
export async function equipTitle(userId: string, title: string): Promise<EquipTitleResult> {
  const character = await db.characterProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!character) return { ok: false, error: "NO_CHARACTER" };

  const unlocked = await db.userSkill.findMany({ where: { userId }, include: { skillNode: { select: { titleReward: true } } } });
  const allowed = getEquippableTitles(SKILL_CONFIG.DEFAULT_TITLE, unlocked.map((u) => u.skillNode.titleReward));
  if (!allowed.includes(title)) return { ok: false, error: "NOT_EARNED" };

  await db.characterProfile.update({ where: { userId }, data: { title } });
  return { ok: true, title };
}
