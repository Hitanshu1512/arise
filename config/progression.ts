// All game-economy constants live here — never hardcoded inline elsewhere
// (design doc §11). This file has two responsibilities: the level curve
// (used since Phase 1 for the Ascension Ring) and, as of Phase 4, the
// XP/stat award formula constants consumed by progressionService.

// --- Level curve ---
// Formula: xpRequiredForLevel(level) = BASE_XP * (level ^ EXPONENT)
// This is the XP needed to go FROM `level` TO `level + 1` — not a
// cumulative/lifetime threshold. calculateLevelProgress() below turns a
// lifetime XP total into a level using this per-level cost.
const BASE_XP = 100;
const EXPONENT = 1.5;

export const MAX_LEVEL = 100; // headroom above the S-rank threshold (75)

export function xpRequiredForLevel(level: number): number {
  return Math.round(BASE_XP * Math.pow(level, EXPONENT));
}

export interface LevelProgress {
  level: number;
  currentXP: number; // XP accumulated within the current level
  xpToNextLevel: number; // XP required to complete the current level (0 at MAX_LEVEL)
  lifetimeXP: number;
}

/**
 * Pure, deterministic: the same lifetimeXP always produces the same level
 * breakdown. This is the single source of truth for level/currentXP —
 * CharacterProfile.level and .currentXP are always SET from this function's
 * output, never incremented independently, so they can never drift from
 * lifetimeXP. Multi-level-ups (a big session pushing through 2+ levels)
 * fall out naturally from the loop, no special-casing needed.
 */
export function calculateLevelProgress(lifetimeXP: number): LevelProgress {
  let level = 1;
  let remaining = lifetimeXP;

  while (level < MAX_LEVEL) {
    const needed = xpRequiredForLevel(level);
    if (remaining < needed) break;
    remaining -= needed;
    level += 1;
  }

  return {
    level,
    currentXP: remaining,
    xpToNextLevel: level < MAX_LEVEL ? xpRequiredForLevel(level) : 0,
    lifetimeXP,
  };
}

// --- XP award formula (Phase 4) ---
export const XP_CONFIG = {
  BASE_XP_PER_SET: 5,
  VOLUME_COEFFICIENT: 0.5, // weight+reps present: coefficient * sqrt(weight * reps)
  REP_ONLY_COEFFICIENT: 2.0, // reps only (bodyweight, no weight logged): coefficient * sqrt(reps)
  MAX_XP_PER_SET: 100, // hard per-set ceiling — defense in depth beyond sqrt diminishing returns
  DIFFICULTY_STEP: 0.15, // multiplier = 1 + (difficulty - 1) * DIFFICULTY_STEP → 1.0x-1.6x across difficulty 1-5
  SESSION_COMPLETION_BONUS: 25, // only awarded if >=1 completed set
  MIN_SESSION_XP: 10, // floor, applies only when at least one set was completed
  MAX_SESSION_XP: 2000, // hard session-level ceiling
  MAX_REWARDED_SETS_PER_SESSION: 40, // only the first N completed sets (by set order) count toward XP/stats
} as const;

// --- Stat award formula (Phase 4) ---
export const STAT_CONFIG = {
  STAT_POINTS_PER_SET: 1, // pool distributed across an exercise's statWeights per completed set
  MAX_STAT_GAIN_PER_SESSION: 50, // per-stat ceiling, backstop beyond the set cap above
} as const;

export function difficultyMultiplier(difficulty: number): number {
  return 1 + (difficulty - 1) * XP_CONFIG.DIFFICULTY_STEP;
}

// --- Skill points (Phase 7) ---
// Skill points are derived, never stored: a character has earned
// POINTS_PER_LEVEL for every level gained above 1. Spent points are the
// sum of the costs of unlocked skill nodes (see services/skillEngine.ts).
export const SKILL_CONFIG = {
  POINTS_PER_LEVEL: 1,
  DEFAULT_TITLE: "Novice", // matches CharacterProfile.title's default
  // Each unlocked skill adds this much bonus workout XP for its tree's stat,
  // by tier. A full tree (1 + 1 + 2 + 1 nodes) gives +30%.
  XP_BONUS_PERCENT_BY_TIER: { 1: 5, 2: 5, 3: 5, 4: 10 } as Record<number, number>,
} as const;

/** Bonus workout XP percent that one unlocked skill of this tier gives. */
export function skillXpBonusPercent(tier: number): number {
  return SKILL_CONFIG.XP_BONUS_PERCENT_BY_TIER[tier] ?? 0;
}

export function skillPointsEarned(level: number): number {
  return Math.max(0, level - 1) * SKILL_CONFIG.POINTS_PER_LEVEL;
}
