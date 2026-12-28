import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max: number;
  /** Fill colour (any CSS colour). */
  color?: string;
  className?: string;
  label?: string;
}

// Thin rounded progress track with a glowing fill in its own colour.
export function ProgressBar({ value, max, color = "#7C5CFF", className, label }: ProgressBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-white/[0.06]", className)}
    >
      <div className="bar-fill h-full rounded-full" style={{ width: `${pct}%`, ["--bar" as string]: color }} />
    </div>
  );
}
