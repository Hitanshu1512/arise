"use client";

import { getRankForLevel } from "./rank";

interface AscensionRingProps {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
  size?: number;
  showLabel?: boolean;
}

/**
 * The product's signature element (design doc §0 and §7): a radial aperture
 * indicator, not a horizontal XP bar. Used on the dashboard (large), in the
 * nav (small, via RankBadge), and as the centerpiece of the level-up moment.
 */
export function AscensionRing({
  level,
  currentXP,
  xpToNextLevel,
  size = 160,
  showLabel = true,
}: AscensionRingProps) {
  const rank = getRankForLevel(level);
  const strokeWidth = size >= 140 ? 6 : 4;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = xpToNextLevel > 0 ? Math.min(currentXP / xpToNextLevel, 1) : 0;
  const dashOffset = circumference * (1 - progress);
  const center = size / 2;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#1A2038"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#E8B04B"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
      {showLabel && (
        <div className="absolute flex flex-col items-center justify-center">
          <span className="font-data text-data-lg text-mist-100">{level}</span>
          <span
            className="font-body text-caption uppercase tracking-wide"
            style={{ color: rank.color }}
          >
            {rank.name}
          </span>
        </div>
      )}
    </div>
  );
}
