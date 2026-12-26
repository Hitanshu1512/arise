"use client";

import { useState, useEffect, useRef } from "react";

/**
 * Purely client-side, ephemeral countdown — no persistence, since a rest
 * timer that survives a refresh isn't meaningfully useful (you'd just
 * restart your rest anyway). Starts automatically when mounted (i.e. right
 * after a set is marked complete).
 */
export function RestTimer({ onDismiss }: { onDismiss: () => void }) {
  const [remaining, setRemaining] = useState(90);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  function adjust(seconds: number) {
    setRemaining((r) => Math.max(0, r + seconds));
  }

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <div className="flex items-center justify-between gap-3 rounded-card border border-ion-500/40 bg-void-900 px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="font-data text-data-lg text-ion-500">
          {minutes}:{secs.toString().padStart(2, "0")}
        </span>
        <div className="flex gap-1">
          <button onClick={() => adjust(-15)} className="rounded-button border border-void-700 px-2 py-1 font-body text-caption text-mist-400 hover:text-mist-100">
            -15s
          </button>
          <button onClick={() => adjust(15)} className="rounded-button border border-void-700 px-2 py-1 font-body text-caption text-mist-400 hover:text-mist-100">
            +15s
          </button>
        </div>
      </div>
      <button onClick={onDismiss} className="font-body text-body-sm text-mist-400 hover:text-mist-100">
        Skip rest
      </button>
    </div>
  );
}
