import { z } from "zod";

export const logSetSchema = z.object({
  sessionExerciseId: z.string().cuid(),
  weight: z.coerce.number().min(0).max(2000).optional(),
  reps: z.coerce.number().int().min(0).max(500).optional(),
  rpe: z.coerce.number().int().min(1).max(10).optional(),
  completed: z.boolean().optional().default(false),
});
export type LogSetInput = z.infer<typeof logSetSchema>;

// null clears a field (the set row sends null when an input is emptied).
// .nullable() must wrap the coercion: coercing null would store 0 instead.
export const updateSetSchema = z.object({
  weight: z.coerce.number().min(0).max(2000).nullable().optional(),
  reps: z.coerce.number().int().min(0).max(500).nullable().optional(),
  rpe: z.coerce.number().int().min(1).max(10).nullable().optional(),
  completed: z.boolean().optional(),
});
export type UpdateSetInput = z.infer<typeof updateSetSchema>;

// PATCH /api/sessions/[id] — a small action union rather than separate
// endpoints for complete/cancel, since both just transition session status.
export const updateSessionSchema = z.object({
  action: z.enum(["complete", "cancel"]).optional(),
  notes: z.string().max(1000).optional(),
});
export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
