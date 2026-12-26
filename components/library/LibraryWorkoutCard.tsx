import { RANKS } from "@/components/ascension/rank";
import { AddLibraryWorkoutButton } from "./AddLibraryWorkoutButton";

interface LibraryWorkoutCardProps {
  workout: {
    key: string;
    name: string;
    focus: string;
    description: string;
    grade: string;
    exercises: Array<{ exercise: string; sets: number; repsMin: number; repsMax: number }>;
  };
  buttonLabel?: string;
}

export function LibraryWorkoutCard({ workout, buttonLabel }: LibraryWorkoutCardProps) {
  const color = RANKS.find((r) => r.key === workout.grade)?.color ?? "#8E96B0";
  return (
    <div className="flex h-full flex-col gap-3 rounded-card border border-void-700 bg-void-900 p-4" data-testid="library-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-display-md text-mist-100">{workout.name}</p>
          <p className="font-body text-caption text-mist-400">{workout.focus}</p>
        </div>
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-button border font-data text-data-md"
          style={{ color, borderColor: color }}
          title={`Grade ${workout.grade}`}
          aria-label={`Grade ${workout.grade}`}
        >
          {workout.grade}
        </span>
      </div>
      <p className="font-body text-body-sm text-mist-400">{workout.description}</p>
      <ul className="flex flex-col gap-1">
        {workout.exercises.map((e) => (
          <li key={e.exercise} className="flex justify-between font-body text-body-sm text-mist-100">
            <span>{e.exercise}</span>
            <span className="font-data text-caption text-mist-400">
              {e.sets} × {e.repsMin === e.repsMax ? e.repsMin : `${e.repsMin}–${e.repsMax}`}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <AddLibraryWorkoutButton libraryKey={workout.key} label={buttonLabel} />
      </div>
    </div>
  );
}
