import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getWorkoutForUser } from "@/services/workoutService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { WorkoutBuilder } from "@/components/workout/WorkoutBuilder";
import { PageHeader } from "@/components/ui/page-header";
import { IconDumbbell } from "@/components/ui/icons";

export default async function EditWorkoutPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const workout = await getWorkoutForUser(userId, params.id);

  if (!workout) {
    return <ErrorMessage message="This workout doesn't exist or may have been deleted." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader icon={<IconDumbbell size={24} />} title="Edit workout" subtitle={workout.name} />
      <WorkoutBuilder
        mode="edit"
        workoutId={workout.id}
        initialName={workout.name}
        initialDescription={workout.description ?? ""}
        initialExercises={workout.exercises.map((we) => ({
          exerciseId: we.exerciseId,
          name: we.exercise.name,
          targetSets: we.targetSets ?? undefined,
          targetRepsMin: we.targetRepsMin ?? undefined,
          targetRepsMax: we.targetRepsMax ?? undefined,
          targetWeight: we.targetWeight ?? undefined,
          notes: we.notes ?? undefined,
        }))}
      />
    </div>
  );
}
