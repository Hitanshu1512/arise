import { AscensionRing } from "./AscensionRing";

interface RankBadgeProps {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
}

// Small ring variant for persistent placement in nav (sidebar/mobile top bar)
// per design doc §13/§15 — same component, smaller size, no center label.
export function RankBadge({ level, currentXP, xpToNextLevel }: RankBadgeProps) {
  return (
    <AscensionRing
      level={level}
      currentXP={currentXP}
      xpToNextLevel={xpToNextLevel}
      size={40}
      showLabel={false}
    />
  );
}
