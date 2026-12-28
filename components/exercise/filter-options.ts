// Mirrors the Prisma/zod enums (prisma/schema.prisma, lib/validation/exercise.ts)
// for rendering filter dropdowns. Kept as plain arrays here rather than
// importing the Prisma enum directly, since this file is used by a client
// component and shouldn't pull in the Prisma client bundle.
export const CATEGORY_OPTIONS = ["STRENGTH", "CARDIO", "MOBILITY"] as const;

export const MUSCLE_GROUP_OPTIONS = [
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
] as const;

export const EQUIPMENT_OPTIONS = [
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
] as const;

export const DIFFICULTY_OPTIONS = [1, 2, 3, 4, 5] as const;
