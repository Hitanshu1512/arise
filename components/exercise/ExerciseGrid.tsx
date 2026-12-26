import { ExerciseCard } from "./ExerciseCard";
import { EmptyState } from "@/components/shared/EmptyState";

interface ExerciseGridProps {
  exercises: Array<{
    id: string;
    name: string;
    category: string;
    primaryMuscleGroup: string;
    equipment: string;
    difficulty: number;
  }>;
  filtersActive: boolean;
}

export function ExerciseGrid({ exercises, filtersActive }: ExerciseGridProps) {
  if (exercises.length === 0) {
    return (
      <EmptyState
        title={filtersActive ? "No exercises match these filters" : "No exercises yet"}
        description={filtersActive ? "Try widening your search or clearing a filter." : "The exercise library hasn't been seeded yet."}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {exercises.map((exercise) => (
        <ExerciseCard key={exercise.id} {...exercise} />
      ))}
    </div>
  );
}
