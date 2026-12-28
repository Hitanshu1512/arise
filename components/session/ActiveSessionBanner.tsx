"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The layout fetches the active session (DB-backed, so it survives refreshes,
// tabs and devices) and passes it down. Hidden on that workout's own screen,
// which already says it's in progress.
export function ActiveSessionBanner({ sessionId, workoutName }: { sessionId: string; workoutName: string }) {
  const pathname = usePathname();
  if (pathname === `/sessions/${sessionId}`) return null;
  return (
    <Link
      href={`/sessions/${sessionId}`}
      className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-card border border-gold-500/40 bg-gold-500/10 px-4 py-3 shadow-[0_0_24px_-10px_rgba(232,176,75,0.7)] transition-colors hover:bg-gold-500/15 md:mx-8 md:mt-6"
    >
      <span className="flex min-w-0 items-center gap-3 font-body text-body-sm text-mist-100">
        <span aria-hidden="true" className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-500 opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-500" />
        </span>
        <span className="truncate">
          Workout in progress: <span className="font-medium">{workoutName}</span>
        </span>
      </span>
      <span className="shrink-0 font-body text-body-sm font-medium text-gold-500">Resume →</span>
    </Link>
  );
}
