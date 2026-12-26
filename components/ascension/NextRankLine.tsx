import { getNextRank } from "./rank";

// "Next: D-Rank at level 10 · 8 levels to go", under the ring.
export function NextRankLine({ level }: { level: number }) {
  const next = getNextRank(level);
  if (!next) return <p className="font-body text-caption text-mist-400">Highest rank reached</p>;
  return (
    <p className="font-body text-caption text-mist-400" data-testid="next-rank">
      Next: <span style={{ color: next.rank.color }}>{next.rank.name}</span> at level {next.rank.minLevel} ·{" "}
      {next.levelsToGo} level{next.levelsToGo === 1 ? "" : "s"} to go
    </p>
  );
}
