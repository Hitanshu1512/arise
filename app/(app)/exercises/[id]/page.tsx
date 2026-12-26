import Link from "next/link";
import { getExerciseById } from "@/services/exerciseService";
import { Badge } from "@/components/ui/badge";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { enumToLabel, categoryBadgeVariant } from "@/lib/format";

export default async function ExerciseDetailPage({ params }: { params: { id: string } }) {
  const exercise = await getExerciseById(params.id);

  if (!exercise) {
    return <ErrorMessage message="This exercise doesn't exist or may have been removed." />;
  }

  const statWeights = exercise.statWeights as Record<string, number>;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/exercises" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
        ← Back to Exercises
      </Link>

      <div>
        <div className="mb-2 flex items-center gap-3">
          <h1 className="font-display text-display-lg text-mist-100">{exercise.name}</h1>
          <Badge variant={categoryBadgeVariant(exercise.category)}>
            {enumToLabel(exercise.category)}
          </Badge>
        </div>
        <p className="font-body text-body-sm text-mist-400">
          {enumToLabel(exercise.primaryMuscleGroup)} · {enumToLabel(exercise.equipment)}
        </p>
      </div>

      <div className="rounded-card border border-void-700 bg-void-900 p-4 md:p-6">
        <p className="mb-1 font-body text-caption font-medium uppercase tracking-wide text-mist-400">Difficulty</p>
        <div className="flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i < exercise.difficulty ? "bg-ion-500" : "bg-void-700"}`}
            />
          ))}
        </div>
      </div>

      {exercise.description && (
        <div>
          <h2 className="mb-2 font-display text-display-md text-mist-100">How to perform it</h2>
          <p className="font-body text-body-md text-mist-100">{exercise.description}</p>
        </div>
      )}

      {statWeights && Object.keys(statWeights).length > 0 && (
        <div>
          <h2 className="mb-2 font-display text-display-md text-mist-100">Stat Contribution</h2>
          <p className="mb-3 font-body text-body-sm text-mist-400">
            Logging this exercise feeds these stats when you complete a workout.
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(statWeights).map(([stat, weight]) => (
              <Badge key={stat} variant="ion">
                {enumToLabel(stat)} {Math.round(weight * 100)}%
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
