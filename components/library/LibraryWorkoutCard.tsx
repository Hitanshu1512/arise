import { RANKS } from "@/components/ascension/rank";
import { AddLibraryWorkoutButton } from "./AddLibraryWorkoutButton";
import { RankEmblem } from "@/components/landing/RankEmblem";
import { repsLabel } from "@/config/workout-library";

interface LibraryWorkoutCardProps {
  workout: {
    key: string;
    name: string;
    focus: string;
    description: string;
    grade: string;
    exercises: Array<{ exercise: string; sets: number; repsMin?: number; repsMax?: number; note?: string }>;
  };
  buttonLabel?: string;
}

export function LibraryWorkoutCard({ workout, buttonLabel }: LibraryWorkoutCardProps) {
  const rank = RANKS.find((r) => r.key === workout.grade);
  const color = rank?.color ?? "#8E96B0";
  return (
    <div className="glass spotlight relative flex h-full flex-col gap-3 overflow-hidden rounded-card p-5" data-testid="library-card">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <div aria-hidden="true" className="absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-25 blur-3xl" style={{ background: color }} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl text-mist-100">{workout.name}</p>
          <p className="font-body text-caption text-mist-400">{workout.focus}</p>
        </div>
        <span className="relative flex shrink-0 flex-col items-center" title={`Grade ${workout.grade}`} aria-label={`Grade ${workout.grade}`}>
          {rank ? (
            <span style={{ filter: `drop-shadow(0 0 10px ${color}66)` }}>
              <RankEmblem rank={rank.key} color={color} size={48} />
            </span>
          ) : null}
          <span className="font-data text-caption" style={{ color }}>
            {workout.grade}-grade
          </span>
        </span>
      </div>
      <p className="relative font-body text-body-sm text-mist-400">{workout.description}</p>
      <ul className="relative flex flex-col gap-1.5 rounded-button border border-white/[0.06] bg-void-950/40 p-3">
        {workout.exercises.map((e, i) => (
          <li key={`${e.exercise}-${i}`} className="flex items-baseline justify-between gap-3 font-body text-body-sm text-mist-100">
            <span className="min-w-0">
              {e.exercise}
              {e.note && <span className="block font-body text-caption text-mist-600">{e.note}</span>}
            </span>
            <span className="shrink-0 font-data text-caption text-mist-400">{repsLabel(e)}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-auto">
        <AddLibraryWorkoutButton libraryKey={workout.key} label={buttonLabel} />
      </div>
    </div>
  );
}
