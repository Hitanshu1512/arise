import { StatCard } from "./StatCard";
import { EmptyState } from "@/components/shared/EmptyState";

interface StatGridProps {
  stats: Array<{ stat: { name: string }; value: number }>;
}

export function StatGrid({ stats }: StatGridProps) {
  if (stats.length === 0) {
    return <EmptyState title="No stats yet" description="Stats populate as you log workouts." />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.stat.name} name={s.stat.name} value={s.value} />
      ))}
    </div>
  );
}
