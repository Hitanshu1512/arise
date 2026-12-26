import { db } from "@/lib/db";
import type { CreateWorkoutInput, UpdateWorkoutInput } from "@/lib/validation/workout";

/**
 * Every function here scopes queries by userId — enforcing resource
 * ownership at the service layer, not just in the UI (per the
 * authorization strategy in the architecture doc, section 8).
 */

const WORKOUT_INCLUDE = {
  exercises: { include: { exercise: true }, orderBy: { order: "asc" as const } },
} as const;

export async function listWorkoutsForUser(userId: string) {
  return db.workout.findMany({
    where: { userId },
    include: WORKOUT_INCLUDE,
    orderBy: { createdAt: "desc" },
  });
}

export async function createWorkout(userId: string, input: CreateWorkoutInput) {
  return db.workout.create({
    data: {
      userId,
      name: input.name,
      description: input.description,
      exercises: {
        create: input.exercises.map((ex, index) => ({
          exerciseId: ex.exerciseId,
          targetSets: ex.targetSets,
          targetRepsMin: ex.targetRepsMin,
          targetRepsMax: ex.targetRepsMax,
          targetWeight: ex.targetWeight,
          notes: ex.notes,
          order: index,
        })),
      },
    },
    include: WORKOUT_INCLUDE,
  });
}

export async function getWorkoutForUser(userId: string, workoutId: string) {
  const workout = await db.workout.findUnique({
    where: { id: workoutId },
    include: WORKOUT_INCLUDE,
  });

  // Ownership check at the service layer — never trust that a client-supplied
  // ID belongs to the requesting user.
  if (!workout || workout.userId !== userId) return null;
  return workout;
}

/**
 * Replaces the workout's full exercise list on every update rather than
 * diffing add/remove/reorder as separate operations — the builder always
 * submits the complete current exercise list, so this stays simple and
 * correct (order is always exactly what was submitted).
 */
export async function updateWorkout(userId: string, workoutId: string, input: UpdateWorkoutInput) {
  const existing = await db.workout.findUnique({ where: { id: workoutId } });
  if (!existing || existing.userId !== userId) return null;

  return db.$transaction(async (tx) => {
    await tx.workoutExercise.deleteMany({ where: { workoutId } });

    return tx.workout.update({
      where: { id: workoutId },
      data: {
        name: input.name,
        description: input.description,
        exercises: {
          create: input.exercises.map((ex, index) => ({
            exerciseId: ex.exerciseId,
            targetSets: ex.targetSets,
            targetRepsMin: ex.targetRepsMin,
            targetRepsMax: ex.targetRepsMax,
            targetWeight: ex.targetWeight,
            notes: ex.notes,
            order: index,
          })),
        },
      },
      include: WORKOUT_INCLUDE,
    });
  });
}

export async function deleteWorkout(userId: string, workoutId: string) {
  const existing = await db.workout.findUnique({ where: { id: workoutId } });
  if (!existing || existing.userId !== userId) return false;

  // Sessions reference this workout via a nullable, onDelete: SetNull FK —
  // deleting the template does NOT delete past sessions, it just detaches
  // them (they already have their own workoutName snapshot).
  await db.workout.delete({ where: { id: workoutId } });
  return true;
}
