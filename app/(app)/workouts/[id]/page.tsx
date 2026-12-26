import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getWorkoutForUser } from "@/services/workoutService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StartWorkoutButton } from "@/components/workout/StartWorkoutButton";
import { DeleteWorkoutButton } from "@/components/workout/DeleteWorkoutButton";
import { enumToLabel, categoryBadgeVariant } from "@/lib/format";

export default async function WorkoutDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const workout = await getWorkoutForUser(userId, params.id);

  if (!workout) {
    return <ErrorMessage message="This workout doesn't exist or may have been deleted." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="font-display text-display-lg text-mist-100">{workout.name}</h1>
          {workout.description && <p className="mt-1 font-body text-body-md text-mist-400">{workout.description}</p>}
        </div>
        <div className="flex gap-2">
          <Link href={`/workouts/${workout.id}/edit`}>
            <Button variant="secondary" size="sm">
              Edit
            </Button>
          </Link>
          <DeleteWorkoutButton workoutId={workout.id} />
        </div>
      </div>

      <StartWorkoutButton workoutId={workout.id} />

      <div className="flex flex-col gap-3">
        <h2 className="font-display text-display-md text-mist-100">Exercises</h2>
        {workout.exercises.map((we) => (
          <div key={we.id} className="rounded-card border border-void-700 bg-void-900 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-body text-body-md font-medium text-mist-100">{we.exercise.name}</p>
              <Badge variant={categoryBadgeVariant(we.exercise.category)}>{enumToLabel(we.exercise.category)}</Badge>
            </div>
            <p className="mt-1 font-body text-body-sm text-mist-400">
              {we.targetSets ? `${we.targetSets} sets` : "No set target"}
              {we.targetRepsMin && we.targetRepsMax
                ? ` × ${we.targetRepsMin}–${we.targetRepsMax} reps`
                : we.targetRepsMin
                  ? ` × ${we.targetRepsMin} reps`
                  : ""}
              {we.targetWeight ? ` @ ${we.targetWeight}` : ""}
            </p>
            {we.notes && <p className="mt-1 font-body text-caption text-mist-400">&ldquo;{we.notes}&rdquo;</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
