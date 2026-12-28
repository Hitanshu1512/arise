import { IconFlame } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface StreakBadgeProps {
  streakCount: number;
  longestStreak?: number;
}

// The streak as one chip: a glowing flame while it's alive. Longest streak
// only shows when it's different from the current one.
export function StreakBadge({ streakCount, longestStreak }: StreakBadgeProps) {
  const alive = streakCount > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-body text-sm font-medium",
        alive ? "border-gold-500/40 bg-gold-500/10 text-gold-500 shadow-[0_0_18px_-6px_rgba(232,176,75,0.8)]" : "border-white/10 bg-white/[0.03] text-mist-400"
      )}
    >
      <IconFlame size={16} />
      {alive ? `${streakCount} day streak` : longestStreak ? "No active streak" : "No streak yet"}
      {longestStreak != null && longestStreak > streakCount ? <span className="text-mist-400"> · best {longestStreak}</span> : null}
    </span>
  );
}
