// Converts SCREAMING_SNAKE_CASE enum values (as stored/filtered in the DB)
// into readable labels for display — e.g. "FULL_BODY" -> "Full Body".
// One place for this so every component renders enums identically.
export function enumToLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const PR_METRIC_LABELS: Record<string, string> = {
  MAX_WEIGHT: "Max Weight",
  MAX_REPS: "Max Reps",
  MAX_VOLUME: "Max Volume",
  ESTIMATED_1RM: "Est. 1RM",
};

export function prMetricLabel(metricType: string): string {
  return PR_METRIC_LABELS[metricType] ?? enumToLabel(metricType);
}

/** Formats a PR value with a unit suited to its metric type. Weight-based
 * metrics round to 1 decimal (loads are often fractional, e.g. 62.5kg);
 * rep counts are always whole numbers. */
export function formatPRValue(metricType: string, value: number): string {
  switch (metricType) {
    case "MAX_REPS":
      return `${Math.round(value)} reps`;
    case "MAX_WEIGHT":
      return `${roundToOneDecimal(value)} kg`;
    case "MAX_VOLUME":
      return `${roundToOneDecimal(value)} kg`;
    case "ESTIMATED_1RM":
      return `${roundToOneDecimal(value)} kg`;
    default:
      return `${value}`;
  }
}

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

// Centralized so exercise category never gets a different badge treatment
// depending on which page renders it — this was previously duplicated
// (and inconsistent) across ExerciseCard, the exercise detail page, and the
// workout detail page. Categories are informational tags, not progression
// signals, so per the design system's own rule ("gold is reserved strictly
// for level/XP/progression"), they stay neutral rather than borrowing gold
// for STRENGTH — a collision with the level-up/PR badges shown elsewhere.
export function categoryBadgeVariant(_category: string): "neutral" {
  return "neutral";
}

/** Static/report-context duration formatting ("42 min 15 sec") — used for
 * completed-session summaries and history, where a written-out duration
 * reads better than a ticking clock. The live in-session timer uses its
 * own MM:SS countdown style (ActiveSessionView) since that's a genuinely
 * different UX context (a running clock, not a report). */
export function formatDuration(totalSeconds: number | null): string {
  if (totalSeconds == null) return "—";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} sec`;
}
