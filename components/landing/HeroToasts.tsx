"use client";

import { useEffect, useState } from "react";
import styles from "./landing.module.css";

// In-game style notifications that pop in around the hero, one after another.
// Each is something the app really shows. Decorative: hidden from screen readers.
const TOASTS = [
  { kicker: "Set logged", line: "Bench 60 kg × 8  ·  +21 XP", tone: "#7C5CFF", pos: "-left-28 top-[14%]" },
  { kicker: "New personal record", line: "Deadlift 140 kg", tone: "#E8B04B", pos: "-right-10 -top-8" },
  { kicker: "Quest cleared", line: "Show Up  ·  +30 XP", tone: "#4ADE80", pos: "-right-14 bottom-[12%]" },
  { kicker: "Streak", line: "Day 7 in a row", tone: "#FB3D71", pos: "-left-24 bottom-[26%]" },
  { kicker: "Skill unlocked", line: "Steady Grip", tone: "#38BDF8", pos: "left-[8%] -bottom-8" },
];

export function HeroToasts() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => n + 1), 2600);
    return () => clearInterval(id);
  }, []);
  const show = [TOASTS[i % TOASTS.length]!, TOASTS[(i + 2) % TOASTS.length]!];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
      {show.map((t, k) => (
        <div
          key={`${i}-${k}`}
          className={`${styles.toast} absolute ${t.pos} rounded-lg border bg-void-950/85 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur`}
          style={{ borderColor: `${t.tone}66`, animationDelay: `${k * 1.3}s` }}
        >
          <p className="font-data text-[0.7rem] uppercase tracking-[0.18em]" style={{ color: t.tone }}>
            {t.kicker}
          </p>
          <p className="whitespace-pre font-body text-body-sm text-mist-100">{t.line}</p>
        </div>
      ))}
    </div>
  );
}
