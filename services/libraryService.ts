import { db } from "@/lib/db";
import { WORKOUT_LIBRARY, getLibraryWorkout, gradeForDifficulty } from "@/config/workout-library";
import { createWorkout } from "@/services/workoutService";

async function exercisesByName(names: string[]) {
  const rows = await db.exercise.findMany({
    where: { name: { in: names }, isCustom: false },
    select: { id: true, name: true, difficulty: true },
  });
  return new Map(rows.map((r) => [r.name, r]));
}

/** The library with each workout's grade, for the library page. Templates
 * that reference a missing exercise are left out rather than shown broken. */
export async function listLibraryWorkouts() {
  const byName = await exercisesByName([...new Set(WORKOUT_LIBRARY.flatMap((w) => w.exercises.map((e) => e.exercise)))]);
  return WORKOUT_LIBRARY.flatMap((w) => {
    const found = w.exercises.map((e) => byName.get(e.exercise));
    if (found.some((f) => !f)) return [];
    const avg = found.reduce((sum, f) => sum + f!.difficulty, 0) / found.length;
    return [{ ...w, grade: gradeForDifficulty(avg) }];
  });
}

/** Copies a library workout into the user's own workouts. Returns null for an unknown key. */
export async function addLibraryWorkout(userId: string, key: string) {
  const template = getLibraryWorkout(key);
  if (!template) return null;
  const byName = await exercisesByName(template.exercises.map((e) => e.exercise));
  if (template.exercises.some((e) => !byName.has(e.exercise))) return null;
  return createWorkout(userId, {
    name: template.name,
    description: template.description,
    exercises: template.exercises.map((e) => ({
      exerciseId: byName.get(e.exercise)!.id,
      targetSets: e.sets,
      targetRepsMin: e.repsMin,
      targetRepsMax: e.repsMax,
    })),
  });
}
