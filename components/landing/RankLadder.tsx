"use client";

import { RANKS } from "@/components/ascension/rank";
import { RankEmblem } from "./RankEmblem";
import { useInView } from "./useInView";
import styles from "./landing.module.css";

// The six ranks from the app's rank table. When the ladder scrolls into view
// a line draws across and each crest lights up in turn.
export function RankLadder() {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  return (
    <section className="relative overflow-hidden border-y border-void-700 bg-void-900">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_120%,rgba(124,92,255,0.18),transparent)]" />
      <div ref={ref} className="relative mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-2 font-display text-display-lg">Six ranks</h2>
        <p className="mb-10 max-w-[52ch] font-body text-body-md text-mist-400">
          A new rank at levels 10, 20, 35, 50 and 75. Each crest is a little more elaborate than the last.
        </p>
        <div className="relative">
          <svg aria-hidden="true" className="absolute left-0 top-[48px] hidden h-1 w-full md:block" preserveAspectRatio="none" viewBox="0 0 100 1">
            <line x1="4" y1="0.5" x2="96" y2="0.5" stroke="#2A3150" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <line
              x1="4" y1="0.5" x2="96" y2="0.5"
              stroke="url(#ladderGrad)" strokeWidth="2" vectorEffect="non-scaling-stroke"
              strokeDasharray="100" strokeDashoffset={inView ? 0 : 100} pathLength={100}
              className={styles.ladderLine}
            />
            <defs>
              <linearGradient id="ladderGrad" x1="0" x2="1">
                {RANKS.map((r, i) => (
                  <stop key={r.key} offset={`${(i / (RANKS.length - 1)) * 100}%`} stopColor={r.color} />
                ))}
              </linearGradient>
            </defs>
          </svg>
          <ol className="relative grid grid-cols-3 gap-y-10 md:grid-cols-6">
            {RANKS.map((rank, i) => (
              <li key={rank.key} className="flex flex-col items-center gap-2 text-center">
                <div
                  className={styles.emblem}
                  style={{
                    opacity: inView ? 1 : 0.25,
                    transform: inView ? "translateY(0)" : "translateY(6px)",
                    filter: inView ? `drop-shadow(0 0 14px ${rank.color}66)` : "none",
                    transitionDelay: `${0.25 * i}s`,
                  }}
                >
                  <RankEmblem rank={rank.key} color={rank.color} size={96} lit={inView} />
                </div>
                <span className="font-display text-display-md" style={{ color: rank.color }}>
                  {rank.name}
                </span>
                <span className="font-body text-body-sm text-mist-400">from level {rank.minLevel}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
