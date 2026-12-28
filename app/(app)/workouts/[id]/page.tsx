import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getWorkoutForUser } from "@/services/workoutService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { IconDumbbell } from "@/components/ui/icons";
import { getWeightUnit } from "@/services/characterService";
import { formatWeight } from "@/lib/units";
import { StartWorkoutButton } from "@/components/workout/StartWorkoutButton";
import { DeleteWorkoutButton } from "@/components/workout/DeleteWorkoutButton";
import { enumToLabel, categoryBadgeVariant } from "@/lib/format";

export default async function WorkoutDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [workout, unit] = await Promise.all([getWorkoutForUser(userId, params.id), getWeightUnit(userId)]);

  if (!workout) {
    return <ErrorMessage message="This workout doesn't exist or may have been deleted." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        icon={<IconDumbbell size={24} />}
        title={workout.name}
        subtitle={workout.description || `${workout.exercises.length} exercise${workout.exercises.length === 1 ? "" : "s"}`}
        actions={
          <>
            <Link href={`/workouts/${workout.id}/edit`} className={buttonClass("secondary", "sm")}>
              Edit
            </Link>
            <DeleteWorkoutButton workoutId={workout.id} />
          </>
        }
      />

      <div className="glass relative overflow-hidden rounded-card p-5 md:p-6">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-xl text-mist-100">Ready when you are</p>
            <p className="font-body text-body-sm text-mist-400">Every set you complete earns XP. Sets pre-fill from your last one.</p>
          </div>
          <div className="md:w-56">
            <StartWorkoutButton workoutId={workout.id} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-display text-xl text-mist-100">Exercises</h2>
        {workout.exercises.map((we, i) => (
          <div key={we.id} className="glass spotlight flex items-start gap-4 rounded-card p-4">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-ion-500/10 font-data text-body-sm text-ion-500">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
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
                {we.targetWeight ? ` @ ${formatWeight(we.targetWeight, unit)}` : ""}
              </p>
              {we.notes && <p className="mt-1 font-body text-caption text-mist-400">&ldquo;{we.notes}&rdquo;</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
