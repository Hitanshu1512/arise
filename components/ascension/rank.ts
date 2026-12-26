// Rank ladder — one place for the E→S rank tiers and their colors (design
// doc §1). Any component needing rank color/name/threshold reads from here,
// so the ladder is never hardcoded in multiple places.
export const RANKS = [
  { key: "E", name: "E-Rank", color: "#6B7280", minLevel: 1 },
  { key: "D", name: "D-Rank", color: "#4ADE80", minLevel: 10 },
  { key: "C", name: "C-Rank", color: "#38BDF8", minLevel: 20 },
  { key: "B", name: "B-Rank", color: "#7C5CFF", minLevel: 35 },
  { key: "A", name: "A-Rank", color: "#E8B04B", minLevel: 50 },
  { key: "S", name: "S-Rank", color: "#FB3D71", minLevel: 75 },
] as const;

export function getRankForLevel(level: number) {
  return [...RANKS].reverse().find((rank) => level >= rank.minLevel) ?? RANKS[0];
}

export type Rank = (typeof RANKS)[number];

/** The next rank above this level and how many levels away it is, or null at the top rank. */
export function getNextRank(level: number): { rank: Rank; levelsToGo: number } | null {
  const next = RANKS.find((rank) => rank.minLevel > level);
  return next ? { rank: next, levelsToGo: next.minLevel - level } : null;
}

/** The rank reached by going from one level to another, or null if the rank didn't change. */
export function rankReached(previousLevel: number, newLevel: number): Rank | null {
  const before = getRankForLevel(previousLevel);
  const after = getRankForLevel(newLevel);
  return after.key !== before.key && newLevel > previousLevel ? after : null;
}
