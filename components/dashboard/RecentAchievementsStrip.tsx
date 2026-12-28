import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/datetime";
import { IconShield } from "@/components/ui/icons";

interface RecentAchievement {
  key: string;
  name: string;
  unlockedAt: Date;
}

// Horizontal scroll strip per the original design doc's dashboard
// hierarchy (§14) — recognition content, lower priority than today's
// actions, so it stays compact and scannable rather than a full grid.
export function RecentAchievementsStrip({ achievements, timeZone }: { achievements: RecentAchievement[]; timeZone: string }) {
  if (achievements.length === 0) {
    return <EmptyState title="No achievements yet" description="Unlock your first one by completing a workout." />;
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {achievements.map((a) => (
        <div
          key={a.key}
          className="flex shrink-0 flex-col gap-1 glass spotlight rounded-card !border-gold-500/40 shadow-[0_0_28px_-14px_rgba(232,176,75,0.55)] px-4 py-3"
        >
          <p className="flex items-center gap-1.5 whitespace-nowrap font-body text-body-sm font-medium text-gold-500">
            <IconShield size={16} /> {a.name}
          </p>
          <p className="font-body text-caption text-mist-400">
            {formatDate(a.unlockedAt, timeZone, "shortDate")}
          </p>
        </div>
      ))}
    </div>
  );
}
