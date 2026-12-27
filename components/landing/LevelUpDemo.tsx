"use client";

import { useState } from "react";
import { AscensionRing } from "@/components/ascension/AscensionRing";
import { getRankForLevel, rankReached } from "@/components/ascension/rank";
import { SystemLine } from "@/components/shared/SystemLine";
import { calculateLevelProgress, xpRequiredForLevel } from "@/config/progression";
import { calculateProgression } from "@/services/progressionEngine";
import { summaryHeadline } from "@/lib/system-messages";

// A sample Push Day, scored with the app's real XP formula (no made-up numbers).
const PUSH_DAY = [
  {
    exercise: { difficulty: 3, statWeights: { strength: 0.75, agility: 0.25 } }, // Bench Press
    sets: Array.from({ length: 4 }, () => ({ completed: true, weight: 60, reps: 8 })),
  },
  {
    exercise: { difficulty: 3, statWeights: { strength: 0.7, agility: 0.3 } }, // Overhead Press
    sets: Array.from({ length: 3 }, () => ({ completed: true, weight: 40, reps: 8 })),
  },
];
const SESSION = calculateProgression(PUSH_DAY);
const SESSION_XP = SESSION.xpEarned; // includes the +25 session bonus

// Start a level-9 character just short of level 10, so the first workout
// crosses into D-Rank.
function xpBeforeLevel(level: number) {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpRequiredForLevel(l);
  return total;
}
const START_XP = xpBeforeLevel(10) - 60;
const START_STATS = { strength: 41, agility: 17 };

export function LevelUpDemo() {
  const [lifetimeXP, setLifetimeXP] = useState(START_XP);
  const [stats, setStats] = useState(START_STATS);
  const [workouts, setWorkouts] = useState(0);
  const [lastLevel, setLastLevel] = useState<number | null>(null);

  const progress = calculateLevelProgress(lifetimeXP);
  const rank = getRankForLevel(progress.level);
  const newRank = lastLevel != null ? rankReached(lastLevel, progress.level) : null;
  const message =
    workouts === 0
      ? { kicker: "Level 9", line: "60 XP from level 10 and a new rank." }
      : summaryHeadline({
          seed: `demo-${workouts}`,
          rankReachedName: newRank?.name ?? null,
          leveledUp: lastLevel != null && progress.level > lastLevel,
          newLevel: progress.level,
          isFirstWorkout: false,
          streakCount: workouts >= 3 ? workouts : null,
        });

  function logWorkout() {
    setLastLevel(progress.level);
    setLifetimeXP((xp) => xp + SESSION_XP);
    setStats((s) => ({
      strength: s.strength + (SESSION.statGains.strength ?? 0),
      agility: s.agility + (SESSION.statGains.agility ?? 0),
    }));
    setWorkouts((n) => n + 1);
  }

  function reset() {
    setLifetimeXP(START_XP);
    setStats(START_STATS);
    setWorkouts(0);
    setLastLevel(null);
  }

  return (
    <div className="relative flex flex-col items-center gap-6 rounded-[28px] border border-void-700 bg-void-900/80 p-6 md:p-8" data-testid="level-demo">
      <div key={newRank ? `rank-${workouts}` : "ring"} className={newRank ? "animate-rank-reveal" : undefined}>
        <AscensionRing level={progress.level} currentXP={progress.currentXP} xpToNextLevel={progress.xpToNextLevel} size={200} />
      </div>
      <div className="min-h-[3.25rem] w-full" aria-live="polite">
        <SystemLine message={message} align="center" />
      </div>
      <dl className="grid w-full grid-cols-3 gap-3 text-center">
        <div>
          <dt className="font-body text-caption text-mist-400">Rank</dt>
          <dd className="font-data text-data-md" style={{ color: rank.color }}>
            {rank.key}
          </dd>
        </div>
        <div>
          <dt className="font-body text-caption text-mist-400">Strength</dt>
          <dd className="font-data text-data-md text-mist-100">{stats.strength}</dd>
        </div>
        <div>
          <dt className="font-body text-caption text-mist-400">Agility</dt>
          <dd className="font-data text-data-md text-mist-100">{stats.agility}</dd>
        </div>
      </dl>
      <div className="flex w-full flex-col items-center gap-2">
        <button
          type="button"
          onClick={logWorkout}
          className="h-12 w-full rounded-button bg-gold-500 font-body font-semibold text-void-950 transition-transform hover:bg-gold-500/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 active:scale-[0.98]"
        >
          Log Push Day (+{SESSION_XP} XP)
        </button>
        <p className="font-body text-caption text-mist-400">
          Bench 4×8 at 60 kg, overhead press 3×8 at 40 kg — scored with the real formula.
          {workouts > 0 && (
            <>
              {" "}
              <button type="button" onClick={reset} className="text-ion-500 underline-offset-2 hover:underline">
                Start over
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
