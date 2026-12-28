import Link from "next/link";
import { getExerciseById } from "@/services/exerciseService";
import { Badge } from "@/components/ui/badge";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { enumToLabel, categoryBadgeVariant } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { IconList } from "@/components/ui/icons";
import { DifficultyPips } from "@/components/exercise/DifficultyPips";
import { statColor } from "@/config/stat-colors";

export default async function ExerciseDetailPage({ params }: { params: { id: string } }) {
  const exercise = await getExerciseById(params.id);

  if (!exercise) {
    return <ErrorMessage message="This exercise doesn't exist or may have been removed." />;
  }

  const statWeights = exercise.statWeights as Record<string, number>;

  return (
    <div className="flex flex-col gap-8">
      <Link href="/exercises" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
        ← Back to Exercises
      </Link>

      <PageHeader
        icon={<IconList size={24} />}
        title={exercise.name}
        subtitle={`${enumToLabel(exercise.primaryMuscleGroup)} · ${enumToLabel(exercise.equipment)}`}
        actions={<Badge variant={categoryBadgeVariant(exercise.category)}>{enumToLabel(exercise.category)}</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr]">
        <Card spotlight={false}>
          <p className="mb-3 font-body text-sm font-medium text-mist-400">Difficulty {exercise.difficulty} of 5</p>
          <DifficultyPips difficulty={exercise.difficulty} />
        </Card>
        {exercise.description && (
          <Card spotlight={false}>
            <h2 className="mb-2 font-display text-xl text-mist-100">How to perform it</h2>
            <p className="font-body text-body-md leading-relaxed text-mist-100">{exercise.description}</p>
          </Card>
        )}
      </div>

      {statWeights && Object.keys(statWeights).length > 0 && (
        <div>
          <h2 className="mb-1 font-display text-xl text-mist-100">Stat Contribution</h2>
          <p className="mb-4 font-body text-body-sm text-mist-400">Logging this exercise feeds these stats when you complete a workout.</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.entries(statWeights).map(([stat, weight]) => {
              const label = enumToLabel(stat);
              const color = statColor(label);
              return (
                <div key={stat} className="glass rounded-card p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-body text-body-md font-medium" style={{ color }}>
                      {label}
                    </span>
                    <span className="font-data text-body-sm text-mist-100">{Math.round(weight * 100)}%</span>
                  </div>
                  <ProgressBar value={Math.round(weight * 100)} max={100} color={color} label={`${label} share`} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
