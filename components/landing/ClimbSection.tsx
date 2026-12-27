"use client";

import { RANKS } from "@/components/ascension/rank";
import { RankEmblem } from "./RankEmblem";
import { useCountUp, useInView } from "./useInView";
import styles from "./landing.module.css";

// One example character at three points on the climb. Bars fill and numbers
// count up as each card scrolls into view.
const STAGES = [
  { when: "Week 1", rank: "E", level: 3, title: "Novice", note: "First quest: show up.", stats: { Strength: 9, Endurance: 6, Agility: 4, Vitality: 7 } },
  { when: "Month 4", rank: "C", level: 24, title: "Frame Builder", note: "The sets get heavier. The ring keeps filling.", stats: { Strength: 132, Endurance: 88, Agility: 61, Vitality: 104 } },
  { when: "Year 2", rank: "S", level: 78, title: "Ironbound", note: "Top rank. From here the work is keeping it.", stats: { Strength: 498, Endurance: 412, Agility: 355, Vitality: 460 } },
] as const;
const MAX = 500;
const STAT_COLORS: Record<string, string> = { Strength: "#E8B04B", Endurance: "#4ADE80", Agility: "#38BDF8", Vitality: "#FB3D71" };

function StageCard({ stage }: { stage: (typeof STAGES)[number] }) {
  const { ref, inView } = useInView<HTMLLIElement>(0.4);
  const rank = RANKS.find((r) => r.key === stage.rank)!;
  const level = useCountUp(stage.level, inView);
  return (
    <li ref={ref} className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-void-700 bg-void-900 p-6">
      <div aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-25 blur-3xl" style={{ background: rank.color }} />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="font-body text-body-sm text-mist-400">{stage.when}</p>
          <p className="font-display text-display-md" style={{ color: rank.color }}>
            {rank.name}
          </p>
          <p className="font-data text-caption text-mist-400">
            Level {level} · {stage.title}
          </p>
        </div>
        <RankEmblem rank={stage.rank} color={rank.color} size={76} />
      </div>
      <ul className="relative flex flex-col gap-3">
        {Object.entries(stage.stats).map(([name, value]) => (
          <li key={name}>
            <div className="mb-1 flex justify-between font-body text-caption text-mist-400">
              <span>{name}</span>
              <span className="font-data text-mist-100">{inView ? value : 0}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-void-700">
              <div className={`${styles.bar} h-full rounded-full`} style={{ width: inView ? `${(value / MAX) * 100}%` : "0%", background: STAT_COLORS[name] }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="relative font-body text-body-sm text-mist-400">{stage.note}</p>
    </li>
  );
}

export function ClimbSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-3 font-display text-display-lg [text-wrap:balance]">From E-Rank to S-Rank</h2>
      <p className="mb-10 max-w-[52ch] font-body text-body-md text-mist-400">
        One example character, three moments on the climb. Your stats grow from the exercises you actually do.
      </p>
      <ol className="grid gap-5 md:grid-cols-3">
        {STAGES.map((s) => (
          <StageCard key={s.when} stage={s} />
        ))}
      </ol>
    </section>
  );
}
