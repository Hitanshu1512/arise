// Pure skill-tree rules — no database access, so they're unit-testable and
// shared by the API (to decide) and the page (to explain). The service in
// skillService.ts loads the data and calls these inside a transaction.

export interface SkillNodeDef {
  key: string;
  tier: number;
  cost: number;
  requiredStatValue: number;
  requiredLevel: number;
  prerequisiteKeys: string[];
}

export type SkillNodeStatus = "UNLOCKED" | "AVAILABLE" | "LOCKED";

// Why a node can't be unlocked yet. Kept as data so the UI can phrase it.
export type SkillBlocker =
  | { kind: "PREREQUISITE"; keys: string[] }
  | { kind: "STAT"; required: number; current: number }
  | { kind: "LEVEL"; required: number; current: number }
  | { kind: "POINTS"; required: number; available: number };

export interface SkillCheckContext {
  unlockedKeys: ReadonlySet<string>;
  statValue: number; // value of the node's tree stat
  level: number;
  pointsAvailable: number;
}

/** Every reason the node can't be unlocked right now. Empty means it can. */
export function getSkillBlockers(node: SkillNodeDef, ctx: SkillCheckContext): SkillBlocker[] {
  const blockers: SkillBlocker[] = [];
  const missing = node.prerequisiteKeys.filter((k) => !ctx.unlockedKeys.has(k));
  if (missing.length > 0) blockers.push({ kind: "PREREQUISITE", keys: missing });
  if (ctx.statValue < node.requiredStatValue) {
    blockers.push({ kind: "STAT", required: node.requiredStatValue, current: ctx.statValue });
  }
  if (ctx.level < node.requiredLevel) blockers.push({ kind: "LEVEL", required: node.requiredLevel, current: ctx.level });
  if (ctx.pointsAvailable < node.cost) {
    blockers.push({ kind: "POINTS", required: node.cost, available: ctx.pointsAvailable });
  }
  return blockers;
}

export function getSkillNodeStatus(node: SkillNodeDef, ctx: SkillCheckContext): SkillNodeStatus {
  if (ctx.unlockedKeys.has(node.key)) return "UNLOCKED";
  return getSkillBlockers(node, ctx).length === 0 ? "AVAILABLE" : "LOCKED";
}

/** Points left to spend. Never negative: a level can't go down, so spent
 * can only exceed earned if the data was edited by hand. */
export function getSkillPointsAvailable(earned: number, spent: number): number {
  return Math.max(0, earned - spent);
}

/** Titles a user may equip: the default plus one per unlocked node. */
export function getEquippableTitles(defaultTitle: string, unlockedTitleRewards: string[]): string[] {
  return [defaultTitle, ...unlockedTitleRewards.filter((t) => t !== defaultTitle)];
}

/** Checks the static shape of a tree's nodes: prerequisites exist, sit in
 * an earlier tier, and the graph has no cycles. Used by tests and by the
 * consistency checker, so a bad seed edit is caught before users see it. */
export function validateSkillGraph(nodes: SkillNodeDef[]): string[] {
  const errors: string[] = [];
  const byKey = new Map(nodes.map((n) => [n.key, n]));
  for (const n of nodes) {
    if (n.cost < 1) errors.push(`${n.key}: cost must be at least 1`);
    for (const p of n.prerequisiteKeys) {
      const parent = byKey.get(p);
      if (!parent) errors.push(`${n.key}: unknown prerequisite ${p}`);
      else if (parent.tier >= n.tier) errors.push(`${n.key}: prerequisite ${p} is not in an earlier tier`);
    }
  }
  return errors;
}

/**
 * Bonus workout XP percent per stat from the skills a character has
 * unlocked. Stats with no unlocked skills are left out.
 */
export function getStatXpBonuses(
  unlocked: ReadonlyArray<{ tier: number; statKey: string }>,
  percentForTier: (tier: number) => number
): Record<string, number> {
  const bonuses: Record<string, number> = {};
  for (const { tier, statKey } of unlocked) {
    const pct = percentForTier(tier);
    if (pct > 0) bonuses[statKey] = (bonuses[statKey] ?? 0) + pct;
  }
  return bonuses;
}
