import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

// Geometry-matched skeletons per design doc §17 — pass className to match
// the exact shape of the card being loaded (e.g. h-24 for a stat card),
// rather than a single generic spinner.
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-card bg-gradient-to-r from-void-800 via-void-700/40 to-void-800",
        className
      )}
      {...props}
    />
  );
}
