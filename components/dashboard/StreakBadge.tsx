import { Badge } from "@/components/ui/badge";

interface StreakBadgeProps {
  streakCount: number;
  longestStreak?: number;
}

// Kept as a single badge (not a separate dashboard section) per the design
// doc's "do not overwhelm the dashboard" guidance — longest streak only
// shows when it's actually different from the current one.
export function StreakBadge({ streakCount, longestStreak }: StreakBadgeProps) {
  return (
    <Badge variant={streakCount > 0 ? "gold" : "neutral"}>
      {streakCount > 0 ? `🔥 ${streakCount} day streak` : longestStreak ? "No active streak" : "No streak yet"}
      {longestStreak != null && longestStreak > streakCount ? ` · best ${longestStreak}` : ""}
    </Badge>
  );
}
