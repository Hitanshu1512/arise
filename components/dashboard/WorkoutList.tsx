import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { buttonClass } from "@/components/ui/button";
import { IconDumbbell } from "@/components/ui/icons";
import { StartWorkoutButton } from "@/components/workout/StartWorkoutButton";

interface WorkoutListProps {
  workouts: Array<{ id: string; name: string; exercises: Array<{ exercise: { name: string } }> }>;
}

// Shows real workout templates, each with a one-click Start action —
// previously this required navigating to the workout detail page first
// (an extra click for the single most common action on the dashboard).
export function WorkoutList({ workouts }: WorkoutListProps) {
  if (workouts.length === 0) {
    return (
      <EmptyState
        title="No workouts yet"
        description="Pick a starter workout, or build your own."
        action={
          <div className="flex gap-2">
            <Link href="/workouts/library" className={buttonClass("primary", "sm")}>
              Browse starter workouts
            </Link>
            <Link href="/workouts/new" className={buttonClass("secondary", "sm")}>
              Build a workout
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {workouts.map((workout) => (
        <li
          key={workout.id}
          className="glass spotlight flex items-center justify-between gap-3 rounded-card p-4"
        >
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-button bg-ion-500/10 text-ion-500">
            <IconDumbbell size={20} />
          </span>
          <Link href={`/workouts/${workout.id}`} className="min-w-0 flex-1 transition-colors hover:text-ion-500">
            <p className="truncate font-body text-body-md font-medium text-mist-100">{workout.name}</p>
            <p className="truncate font-body text-body-sm text-mist-400">
              {workout.exercises.map((e) => e.exercise.name).join(", ")}
            </p>
          </Link>
          <StartWorkoutButton workoutId={workout.id} size="sm" />
        </li>
      ))}
    </ul>
  );
}
