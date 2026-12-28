"use client";

import { SetRow, type SetData } from "./SetRow";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconPlus } from "@/components/ui/icons";
import { useWeightUnit } from "@/components/shared/WeightUnitProvider";
import { formatWeight } from "@/lib/units";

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
  const unit = useWeightUnit();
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
  const targetWeight = exercise.targetWeight ? ` @ ${formatWeight(exercise.targetWeight, unit)}` : "";
  const done = exercise.sets.filter((s) => s.completed).length;

  return (
    <Card spotlight={false} className="p-4 md:p-5">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-lg text-mist-100">{exercise.exerciseName}</p>
          {(targetLabel || targetWeight) && (
            <p className="font-body text-caption text-mist-400">
              Target: {targetLabel}
              {targetWeight}
            </p>
          )}
        </div>
        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-data text-caption text-mist-400">
          {done}/{exercise.sets.length} done
        </span>
      </div>
      {exercise.previousPerformance && (
        <p className="mb-1 font-body text-caption text-ion-500">
          Last time: {exercise.previousPerformance.weight != null ? formatWeight(exercise.previousPerformance.weight, unit) : "–"} × {exercise.previousPerformance.reps ?? "–"}
        </p>
      )}
      {exercise.notes && <p className="mt-1 font-body text-caption text-mist-400">&ldquo;{exercise.notes}&rdquo;</p>}

      <div className="mt-3 flex flex-col gap-2">
        {exercise.sets.map((set) => (
          <SetRow key={set.id} set={set} onUpdate={onUpdateSet} onDelete={onDeleteSet} />
        ))}
      </div>

      <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => onAddSet(exercise.id)}>
        <IconPlus size={16} /> Add set
      </Button>
    </Card>
  );
}
