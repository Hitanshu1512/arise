import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getSkillBlockers,
  getSkillNodeStatus,
  getSkillPointsAvailable,
  getEquippableTitles,
  validateSkillGraph,
  getStatXpBonuses,
  type SkillNodeDef,
} from "@/services/skillEngine";
import { skillPointsEarned, skillXpBonusPercent } from "@/config/progression";
import { unlockSkillSchema, equipTitleSchema } from "@/lib/validation/skill";

const root: SkillNodeDef = { key: "s-1", tier: 1, cost: 1, requiredStatValue: 5, requiredLevel: 1, prerequisiteKeys: [] };
const second: SkillNodeDef = { key: "s-2", tier: 2, cost: 1, requiredStatValue: 20, requiredLevel: 3, prerequisiteKeys: ["s-1"] };
const left: SkillNodeDef = { key: "s-3a", tier: 3, cost: 2, requiredStatValue: 50, requiredLevel: 6, prerequisiteKeys: ["s-2"] };
const right: SkillNodeDef = { key: "s-3b", tier: 3, cost: 2, requiredStatValue: 50, requiredLevel: 6, prerequisiteKeys: ["s-2"] };
const cap: SkillNodeDef = { key: "s-4", tier: 4, cost: 3, requiredStatValue: 120, requiredLevel: 10, prerequisiteKeys: ["s-3a", "s-3b"] };

const ctx = (over: Partial<Parameters<typeof getSkillBlockers>[1]> = {}) => ({
  unlockedKeys: new Set<string>(),
  statValue: 0,
  level: 1,
  pointsAvailable: 0,
  ...over,
});

test("skill points: none at level 1, one per level after that", () => {
  assert.equal(skillPointsEarned(1), 0);
  assert.equal(skillPointsEarned(2), 1);
  assert.equal(skillPointsEarned(10), 9);
  assert.equal(skillPointsEarned(0), 0);
});

test("available points never go negative", () => {
  assert.equal(getSkillPointsAvailable(5, 2), 3);
  assert.equal(getSkillPointsAvailable(2, 5), 0);
});

test("root node: available once stat and points are there", () => {
  assert.equal(getSkillNodeStatus(root, ctx({ statValue: 5, pointsAvailable: 1 })), "AVAILABLE");
  assert.deepEqual(getSkillBlockers(root, ctx({ statValue: 4, pointsAvailable: 1 })), [{ kind: "STAT", required: 5, current: 4 }]);
  assert.deepEqual(getSkillBlockers(root, ctx({ statValue: 5 })), [{ kind: "POINTS", required: 1, available: 0 }]);
});

test("every unmet requirement is reported, not just the first", () => {
  const kinds = getSkillBlockers(second, ctx({ statValue: 1, level: 2 })).map((b) => b.kind);
  assert.deepEqual(kinds, ["PREREQUISITE", "STAT", "LEVEL", "POINTS"]);
});

test("capstone needs both branches", () => {
  const c = ctx({ unlockedKeys: new Set(["s-1", "s-2", "s-3a"]), statValue: 200, level: 20, pointsAvailable: 10 });
  assert.deepEqual(getSkillBlockers(cap, c), [{ kind: "PREREQUISITE", keys: ["s-3b"] }]);
  c.unlockedKeys = new Set(["s-1", "s-2", "s-3a", "s-3b"]);
  assert.equal(getSkillNodeStatus(cap, c), "AVAILABLE");
});

test("an unlocked node reports UNLOCKED even if the requirements would now fail", () => {
  assert.equal(getSkillNodeStatus(root, ctx({ unlockedKeys: new Set(["s-1"]) })), "UNLOCKED");
});

test("exact thresholds count as met", () => {
  const c = ctx({ unlockedKeys: new Set(["s-1"]), statValue: 20, level: 3, pointsAvailable: 1 });
  assert.equal(getSkillNodeStatus(second, c), "AVAILABLE");
});

test("equippable titles: default first, no duplicates", () => {
  assert.deepEqual(getEquippableTitles("Novice", []), ["Novice"]);
  assert.deepEqual(getEquippableTitles("Novice", ["Grip Keeper", "Novice"]), ["Novice", "Grip Keeper"]);
});

test("skill graph validation catches bad seed data", () => {
  assert.deepEqual(validateSkillGraph([root, second, left, right, cap]), []);
  assert.equal(validateSkillGraph([second]).length, 1); // unknown prerequisite
  assert.equal(validateSkillGraph([root, { ...second, tier: 1 }]).length, 1); // same-tier prerequisite
  assert.equal(validateSkillGraph([{ ...root, cost: 0 }]).length, 1);
});

test("skill request validation", () => {
  assert.equal(unlockSkillSchema.safeParse({ nodeKey: "strength-1" }).success, true);
  assert.equal(unlockSkillSchema.safeParse({ nodeKey: "" }).success, false);
  assert.equal(unlockSkillSchema.safeParse({}).success, false);
  assert.equal(equipTitleSchema.safeParse({ title: "Grip Keeper" }).success, true);
  assert.equal(equipTitleSchema.safeParse({ title: "x".repeat(61) }).success, false);
});

test("XP bonuses add up per stat by tier; a full tree gives +30%", () => {
  const fullTree = [1, 2, 3, 3, 4].map((tier) => ({ tier, statKey: "strength" }));
  const b = getStatXpBonuses([...fullTree, { tier: 1, statKey: "vitality" }], skillXpBonusPercent);
  assert.deepEqual(b, { strength: 30, vitality: 5 });
  assert.deepEqual(getStatXpBonuses([], skillXpBonusPercent), {});
  assert.equal(skillXpBonusPercent(9), 0);
});
