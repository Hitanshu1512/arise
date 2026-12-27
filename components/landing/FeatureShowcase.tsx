"use client";

import type { ReactNode } from "react";
import { useInView } from "./useInView";
import styles from "./landing.module.css";

// Each feature gets a small live illustration of what it does in the app.
// Loops run only while the tile is on screen.

function QuestsArt() {
  const rows = [["Show Up", "+30 XP"], ["Beat Yesterday", "+40 XP"], ["Loosen Up", "+25 XP"]];
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {rows.map(([name, xp], i) => (
        <g key={name} transform={`translate(10 ${12 + i * 36})`}>
          <rect width="240" height="28" rx="7" fill="#121729" stroke="#2A3150" />
          <rect x="10" y="7" width="14" height="14" rx="3" fill="none" stroke="#4ADE80" strokeWidth="1.6" />
          <path d="M13 14 l3 3 l6 -7" fill="none" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="24" className={styles.tick} style={{ animationDelay: `${i * 0.5}s` }} />
          <text x="34" y="18.5" fill="#F1F3F8" fontSize="11" fontFamily="var(--font-inter), sans-serif">{name}</text>
          <text x="230" y="18.5" fill="#E8B04B" fontSize="10" textAnchor="end" fontFamily="var(--font-mono), monospace">{xp}</text>
        </g>
      ))}
    </svg>
  );
}

function SkillTreeArt() {
  const nodes = [[130, 16], [130, 50], [92, 86], [168, 86], [130, 112]] as const;
  const edges = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]] as const;
  return (
    <svg viewBox="0 0 260 128" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {edges.map(([a, b]) => (
        <line key={`${a}${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#2A3150" strokeWidth="2" />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" stroke="#7C5CFF" strokeWidth="2" className={styles.nodeGlow} style={{ animationDelay: `${[0, 0.4, 0.8, 0.8, 1.2][i]}s` }} />
      ))}
      <text x="190" y="20" fill="#8E96B0" fontSize="10" fontFamily="var(--font-mono), monospace">+5% XP</text>
      <text x="22" y="90" fill="#8E96B0" fontSize="10" fontFamily="var(--font-mono), monospace">Title</text>
    </svg>
  );
}

function RecordsArt() {
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {[30, 60, 90].map((y) => (
        <line key={y} x1="14" y1={y} x2="246" y2={y} stroke="#1A2038" />
      ))}
      <polyline points="14,98 52,90 90,92 128,74 166,70 204,52 236,30" fill="none" stroke="#E8B04B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={styles.drawLine} />
      <g className={styles.pop} style={{ transformOrigin: "236px 30px" }}>
        <circle cx="236" cy="30" r="5" fill="#E8B04B" />
        <rect x="168" y="6" width="58" height="18" rx="5" fill="#E8B04B" />
        <text x="197" y="18.5" fill="#0A0E1A" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="var(--font-inter), sans-serif">NEW PR</text>
      </g>
    </svg>
  );
}

function StreakArt() {
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={`translate(${22 + i * 33} 72)`}>
          <circle r="12" fill={i < 6 ? "#FB3D71" : "#121729"} fillOpacity={i < 6 ? 0.18 + i * 0.1 : 1} stroke="#FB3D71" strokeOpacity={i < 6 ? 0.9 : 0.4} strokeWidth="1.6" />
          <text y="30" fill="#8E96B0" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono), monospace">{"MTWTFSS"[i]}</text>
        </g>
      ))}
      <g transform="translate(220 22)">
        <g className={styles.flame} style={{ transformBox: "fill-box" }}>
          <path d="M0 26 C-14 22 -12 8 -4 0 C-4 8 2 10 4 4 C10 12 14 22 0 26 Z" fill="#E8B04B" />
          <path d="M0 26 C-6 22 -5 15 -1 11 C0 16 3 17 4 14 C6 19 6 24 0 26 Z" fill="#FB3D71" />
        </g>
      </g>
      <text x="22" y="32" fill="#F1F3F8" fontSize="13" fontFamily="var(--font-chakra), sans-serif">Day 6 in a row</text>
    </svg>
  );
}

function StarterArt() {
  const tiles = [["E", "#6B7280"], ["D", "#4ADE80"], ["C", "#38BDF8"], ["B", "#7C5CFF"], ["A", "#E8B04B"]] as const;
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {tiles.map(([g, c], i) => (
        <g key={g} transform={`translate(${16 + i * 47} ${34 + (i % 2) * 8})`}>
          <rect width="38" height="44" rx="8" fill="#121729" stroke={c} strokeWidth="1.8" />
          <text x="19" y="29" fill={c} fontSize="20" textAnchor="middle" fontFamily="var(--font-mono), monospace">{g}</text>
        </g>
      ))}
    </svg>
  );
}

function AchievementArt() {
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${70 + i * 60} 60)`}>
          <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="#121729" stroke={i === 1 ? "#E8B04B" : "#2A3150"} strokeWidth="2" />
          <text y="6" fill={i === 1 ? "#E8B04B" : "#4A5270"} fontSize="16" textAnchor="middle" fontFamily="var(--font-mono), monospace">{["1", "10", "25"][i]}</text>
        </g>
      ))}
      <g className={styles.pop} style={{ transformOrigin: "130px 60px" }}>
        <circle cx="130" cy="60" r="38" fill="none" stroke="#E8B04B" strokeOpacity="0.5" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

const FEATURES: Array<{ title: string; body: string; art: ReactNode; wide?: boolean }> = [
  { title: "Daily quests", body: "Three small goals that reset at your midnight: show up, beat a record, loosen up.", art: <QuestsArt />, wide: true },
  { title: "Skill trees", body: "Each level gives a skill point. Spend it on four paths for XP bonuses and titles.", art: <SkillTreeArt /> },
  { title: "Personal records", body: "Best weight, reps, volume and estimated max — tracked for every lift, automatically.", art: <RecordsArt /> },
  { title: "Streaks", body: "Train on consecutive days and the flame grows. Miss a day and a fresh one starts.", art: <StreakArt /> },
  { title: "Starter workouts", body: "Seven ready-made workouts, graded E to A, for days you don't want to plan.", art: <StarterArt /> },
  { title: "Achievements", body: "Milestones for workouts, streaks, records and levels, each with bonus XP.", art: <AchievementArt />, wide: true },
];

function Tile({ f }: { f: (typeof FEATURES)[number] }) {
  const { ref, inView } = useInView<HTMLLIElement>(0.2);
  return (
    <li
      ref={ref}
      className={`group flex flex-col gap-4 rounded-2xl border border-void-700 bg-gradient-to-b from-void-900 to-void-950 p-6 ${f.wide ? "md:col-span-2" : ""} ${inView ? "" : styles.paused}`}
    >
      <div className="h-36 rounded-xl border border-void-700/60 bg-void-950/60 px-3 py-2">{f.art}</div>
      <div>
        <h3 className="mb-1 font-display text-display-md">{f.title}</h3>
        <p className="max-w-[48ch] font-body text-body-md text-mist-400">{f.body}</p>
      </div>
    </li>
  );
}

export function FeatureShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-10 font-display text-display-lg [text-wrap:balance]">What keeps you coming back</h2>
      <ul className="grid gap-5 md:grid-cols-4">
        {FEATURES.map((f) => (
          <Tile key={f.title} f={f} />
        ))}
      </ul>
    </section>
  );
}
