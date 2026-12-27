import styles from "./landing.module.css";

// A slow ticker of the moments the app celebrates. Pauses on hover.
const ITEMS = [
  ["Level up", "Level 12 reached", "#E8B04B"],
  ["Quest cleared", "Consistent Effort  +150 XP", "#4ADE80"],
  ["New PR", "Squat 100 kg × 5", "#E8B04B"],
  ["Rank up", "You've climbed to C-Rank", "#38BDF8"],
  ["Skill unlocked", "Loaded Frame", "#7C5CFF"],
  ["Streak", "Day 14 in a row", "#FB3D71"],
  ["Achievement", "10 Workouts", "#4ADE80"],
] as const;

export function Ticker() {
  const row = ITEMS.map(([k, v, c]) => (
    <span key={k + v} className="mx-6 inline-flex items-baseline gap-3 whitespace-pre">
      <span className="font-data text-caption uppercase tracking-[0.18em]" style={{ color: c }}>
        {k}
      </span>
      <span className="font-body text-body-sm text-mist-100">{v}</span>
      <span aria-hidden="true" className="text-void-700">
        ◆
      </span>
    </span>
  ));
  return (
    <div className={`${styles.ticker} overflow-hidden border-y border-void-700 bg-void-900/70 py-3`} aria-label="Examples of in-app notifications">
      <div className={styles.tickerTrack}>
        {row}
        <span aria-hidden="true" className="contents">
          {row}
        </span>
      </div>
    </div>
  );
}
