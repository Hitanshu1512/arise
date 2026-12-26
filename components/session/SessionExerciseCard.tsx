"use client";

import { SetRow, type SetData } from "./SetRow";
import { Button } from "@/components/ui/button";

export interface SessionExerciseData {
  id: string; // SessionExercise id
  exerciseId: string;
  exerciseName: string;
  targetSets: number | null;
  targetRepsMin: number | null;
  targetRepsMax: number | null;
  targetWeight: number | null;
  notes: string | null;
  sets: SetData[];
  previousPerformance: { weight: number | null; reps: number | null } | null;
}

interface SessionExerciseCardProps {
  exercise: SessionExerciseData;
  onAddSet: (sessionExerciseId: string) => void;
  onUpdateSet: (setId: string, updates: Partial<Pick<SetData, "weight" | "reps" | "rpe" | "completed">>) => void;
  onDeleteSet: (setId: string) => void;
}

export function SessionExerciseCard({ exercise, onAddSet, onUpdateSet, onDeleteSet }: SessionExerciseCardProps) {
  const targetLabel = [
    exercise.targetSets ? `${exercise.targetSets} sets` : null,
    exercise.targetRepsMin && exercise.targetRepsMax
      ? `${exercise.targetRepsMin}–${exercise.targetRepsMax} reps`
      : exercise.targetRepsMin
        ? `${exercise.targetRepsMin} reps`
        : null,
  ]
    .filter(Boolean)
    .join(" × ");

  return (
    <div className="rounded-card border border-void-700 bg-void-900 p-4">
      <div className="mb-1 flex items-start justify-between gap-2">
        <p className="font-body text-body-md font-medium text-mist-100">{exercise.exerciseName}</p>
      </div>
      {targetLabel && <p className="font-body text-caption text-mist-400">Target: {targetLabel}</p>}
      {exercise.previousPerformance && (
        <p className="font-body text-caption text-ion-500">
          Last time: {exercise.previousPerformance.weight ?? "–"} × {exercise.previousPerformance.reps ?? "–"}
        </p>
      )}
      {exercise.notes && <p className="mt-1 font-body text-caption text-mist-400">&ldquo;{exercise.notes}&rdquo;</p>}

      <div className="mt-3 flex flex-col gap-2">
        {exercise.sets.map((set) => (
          <SetRow key={set.id} set={set} onUpdate={onUpdateSet} onDelete={onDeleteSet} />
        ))}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-2"
        onClick={() => onAddSet(exercise.id)}
      >
        + Add Set
      </Button>
    </div>
  );
}
