import { RANKS } from "@/components/ascension/rank";

// Difficulty 1–5 as five pips coloured like the rank ladder (E → A).
export function DifficultyPips({ difficulty, className = "" }: { difficulty: number; className?: string }) {
  const color = RANKS[Math.max(0, Math.min(4, difficulty - 1))]?.color ?? "#7C5CFF";
  return (
    <div className={`flex gap-1 ${className}`} role="img" aria-label={`Difficulty ${difficulty} of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className="h-1.5 flex-1 rounded-full"
          style={i < difficulty ? { background: color, boxShadow: `0 0 8px -2px ${color}` } : { background: "rgba(255,255,255,0.07)" }}
        />
      ))}
    </div>
  );
}
