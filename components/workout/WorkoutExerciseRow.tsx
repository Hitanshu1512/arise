"use client";

export interface BuilderExercise {
  exerciseId: string;
  name: string;
  targetSets?: number;
  targetRepsMin?: number;
  targetRepsMax?: number;
  targetWeight?: number;
  notes?: string;
}

interface WorkoutExerciseRowProps {
  exercise: BuilderExercise;
  index: number;
  total: number;
  onChange: (index: number, updates: Partial<BuilderExercise>) => void;
  onRemove: (index: number) => void;
  onMove: (index: number, direction: "up" | "down") => void;
}

const INPUT_CLASSES =
  "w-full rounded-button border border-void-700 bg-void-950 px-2 py-1.5 font-body text-body-sm text-mist-100 focus:border-ion-500 focus:outline-none";

export function WorkoutExerciseRow({ exercise, index, total, onChange, onRemove, onMove }: WorkoutExerciseRowProps) {
  return (
    <div className="rounded-card border border-void-700 bg-void-900 p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <p className="font-body text-body-md font-medium text-mist-100">{exercise.name}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, "up")}
            className="rounded-button px-2 py-1 font-body text-body-sm text-mist-400 hover:text-mist-100 disabled:opacity-30"
            aria-label="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, "down")}
            className="rounded-button px-2 py-1 font-body text-body-sm text-mist-400 hover:text-mist-100 disabled:opacity-30"
            aria-label="Move down"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="rounded-button px-2 py-1 font-body text-body-sm text-crimson-500 hover:bg-crimson-500/10"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <label className="flex flex-col gap-1">
          <span className="font-body text-caption text-mist-400">Sets</span>
          <input
            type="number"
            min={1}
            max={20}
            className={INPUT_CLASSES}
            value={exercise.targetSets ?? ""}
            onChange={(e) => onChange(index, { targetSets: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-body text-caption text-mist-400">Reps min</span>
          <input
            type="number"
            min={1}
            max={200}
            className={INPUT_CLASSES}
            value={exercise.targetRepsMin ?? ""}
            onChange={(e) => onChange(index, { targetRepsMin: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-body text-caption text-mist-400">Reps max</span>
          <input
            type="number"
            min={1}
            max={200}
            className={INPUT_CLASSES}
            value={exercise.targetRepsMax ?? ""}
            onChange={(e) => onChange(index, { targetRepsMax: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-body text-caption text-mist-400">Weight (opt.)</span>
          <input
            type="number"
            min={0}
            step="0.5"
            className={INPUT_CLASSES}
            value={exercise.targetWeight ?? ""}
            onChange={(e) => onChange(index, { targetWeight: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
      </div>

      <label className="mt-3 flex flex-col gap-1">
        <span className="font-body text-caption text-mist-400">Notes (optional)</span>
        <input
          type="text"
          maxLength={300}
          className={INPUT_CLASSES}
          value={exercise.notes ?? ""}
          onChange={(e) => onChange(index, { notes: e.target.value || undefined })}
          placeholder="e.g. pause at the bottom, use straps"
        />
      </label>
    </div>
  );
}
