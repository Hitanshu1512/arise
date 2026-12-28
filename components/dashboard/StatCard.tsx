import { statColor } from "@/config/stat-colors";

interface StatCardProps {
  name: string;
  value: number;
}

// One core stat: its own colour, the value large, and five ticks that fill
// every 20 points (a stat sheet, not a loading bar).
export function StatCard({ name, value }: StatCardProps) {
  const filledTicks = Math.min(Math.floor(value / 20), 5);
  const color = statColor(name);

  return (
    <div className="glass spotlight relative overflow-hidden rounded-card p-4">
      <div aria-hidden="true" className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-25 blur-2xl" style={{ background: color }} />
      <p className="relative font-body text-sm font-medium text-mist-400">{name}</p>
      <p className="relative mt-1 font-data text-data-lg" style={{ color }}>
        {value}
      </p>
      <div className="relative mt-3 flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full"
            style={i < filledTicks ? { background: color, boxShadow: `0 0 8px -1px ${color}` } : { background: "rgba(255,255,255,0.07)" }}
          />
        ))}
      </div>
    </div>
  );
}
