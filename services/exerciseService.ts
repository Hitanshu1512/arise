import { db } from "@/lib/db";
import type { ListExercisesQuery } from "@/lib/validation/exercise";

export async function listExercises(params: ListExercisesQuery) {
  return db.exercise.findMany({
    where: {
      category: params.category,
      primaryMuscleGroup: params.muscleGroup,
      equipment: params.equipment,
      difficulty: params.difficulty,
      name: params.search ? { contains: params.search, mode: "insensitive" } : undefined,
    },
    orderBy: { name: "asc" },
  });
}

export async function getExerciseById(id: string) {
  return db.exercise.findUnique({ where: { id } });
}
