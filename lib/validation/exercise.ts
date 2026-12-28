import { z } from "zod";

// Mirrors the enums in prisma/schema.prisma — kept as an explicit zod enum
// (not derived from the Prisma enum) so query-string validation doesn't
// depend on the Prisma client being generated, and so invalid values fail
// with a clean 400 instead of an unhandled Prisma error.
export const exerciseCategoryEnum = z.enum(["STRENGTH", "CARDIO", "MOBILITY"]);
export const muscleGroupEnum = z.enum([
  "CHEST",
  "BACK",
  "SHOULDERS",
  "BICEPS",
  "TRICEPS",
  "FOREARMS",
  "CORE",
  "QUADS",
  "HAMSTRINGS",
  "GLUTES",
  "CALVES",
  "NECK",
  "FULL_BODY",
]);
export const equipmentEnum = z.enum([
  "BARBELL",
  "DUMBBELL",
  "KETTLEBELL",
  "MACHINE",
  "CABLE",
  "BODYWEIGHT",
  "RESISTANCE_BAND",
  "JUMP_ROPE",
  "ROWER",
  "NONE",
]);

// Validates the GET /api/exercises query string. All fields optional —
// an empty query returns the full (unfiltered) list.
export const listExercisesQuerySchema = z.object({
  category: exerciseCategoryEnum.optional(),
  muscleGroup: muscleGroupEnum.optional(),
  equipment: equipmentEnum.optional(),
  difficulty: z.coerce.number().int().min(1).max(5).optional(),
  search: z.string().max(100).optional(),
});

export type ListExercisesQuery = z.infer<typeof listExercisesQuerySchema>;
