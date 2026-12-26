import { z } from "zod";

// Shared by both create and update — each exercise entry in a workout template.
const workoutExerciseInputSchema = z.object({
  exerciseId: z.string().cuid(),
  targetSets: z.coerce.number().int().min(1).max(20).optional(),
  targetRepsMin: z.coerce.number().int().min(1).max(200).optional(),
  targetRepsMax: z.coerce.number().int().min(1).max(200).optional(),
  targetWeight: z.coerce.number().min(0).max(2000).optional(),
  notes: z.string().max(300).optional(),
}).refine((ex) => ex.targetRepsMin == null || ex.targetRepsMax == null || ex.targetRepsMin <= ex.targetRepsMax, {
  message: "Minimum reps can't be higher than maximum reps",
  path: ["targetRepsMax"],
});

export const createWorkoutSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
  description: z.string().max(500).optional(),
  exercises: z.array(workoutExerciseInputSchema).min(1, "Add at least one exercise"),
});

export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;

// Update uses the same shape — the workout's exercise list is fully replaced
// on each save (see workoutService.updateWorkout), which keeps the mutation
// simple and avoids diffing add/remove/reorder as three separate operations.
export const updateWorkoutSchema = createWorkoutSchema;
export type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>;
