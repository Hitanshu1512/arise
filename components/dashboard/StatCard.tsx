interface StatCardProps {
  name: string;
  value: number;
}

// Compact, data-dense per design doc §9. Tick bar is discrete (5 segments),
// not a smooth bar — deliberately reads as a "stat sheet," not a loading bar.
// Tick thresholds are a simple fixed scale for Phase 1; a properly tuned
// relative scale can come once real usage data exists.
export function StatCard({ name, value }: StatCardProps) {
  const filledTicks = Math.min(Math.floor(value / 20), 5);

  return (
    <div className="rounded-card border border-void-700 bg-void-900 p-4">
      <p className="font-body text-caption font-medium uppercase tracking-wide text-mist-400">{name}</p>
      <p className="mt-1 font-data text-data-md text-mist-100">{value}</p>
      <div className="mt-3 flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full ${i < filledTicks ? "bg-ion-500" : "bg-void-700"}`}
          />
        ))}
      </div>
    </div>
  );
}
