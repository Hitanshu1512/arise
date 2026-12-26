import Link from "next/link";

// Server-rendered (no client fetch needed) — the layout already fetches
// this via findActiveSessionForUser and passes it down. DB-backed, so it
// persists correctly across refreshes, tabs, and devices.
export function ActiveSessionBanner({ sessionId, workoutName }: { sessionId: string; workoutName: string }) {
  return (
    <Link
      href={`/sessions/${sessionId}`}
      className="flex items-center justify-between border-b border-gold-500/40 bg-gold-500/10 px-4 py-2"
    >
      <span className="font-body text-body-sm text-mist-100">
        Workout in progress: <span className="font-medium">{workoutName}</span>
      </span>
      <span className="font-body text-body-sm font-medium text-gold-500">Resume →</span>
    </Link>
  );
}
