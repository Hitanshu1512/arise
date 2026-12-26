import { db } from "@/lib/db";
import type { LogSetInput, UpdateSetInput } from "@/lib/validation/session";
import type { SessionStatus } from "@prisma/client";

export const REPS_REQUIRED_MESSAGE = "Enter reps before marking a set done.";

/** Thrown when a set change breaks a rule the client should show to the user. */
export class SetValidationError extends Error {}

function hasReps(reps: number | null | undefined): boolean {
  return typeof reps === "number" && reps >= 1;
}

const SESSION_INCLUDE = {
  exercises: {
    include: { exercise: true, sets: { orderBy: { setNumber: "asc" as const } } },
    orderBy: { order: "asc" as const },
  },
} as const;

/**
 * Starts a session from a workout template. This is the one place a
 * WorkoutExercise's current config gets copied into a SessionExercise
 * snapshot — after this point, editing or deleting the template has no
 * effect on the session (see the schema comment in prisma/schema.prisma).
 */
export async function startSession(userId: string, workoutId: string) {
  const workout = await db.workout.findUnique({
    where: { id: workoutId },
    include: { exercises: { orderBy: { order: "asc" } } },
  });

  if (!workout || workout.userId !== userId) return null;

  return db.workoutSession.create({
    data: {
      userId,
      workoutId: workout.id,
      workoutName: workout.name,
      status: "ACTIVE",
      exercises: {
        create: workout.exercises.map((ex) => ({
          exerciseId: ex.exerciseId,
          order: ex.order,
          targetSets: ex.targetSets,
          targetRepsMin: ex.targetRepsMin,
          targetRepsMax: ex.targetRepsMax,
          targetWeight: ex.targetWeight,
          notes: ex.notes,
        })),
      },
    },
    include: SESSION_INCLUDE,
  });
}

export async function getSessionForUser(userId: string, sessionId: string) {
  const session = await db.workoutSession.findUnique({
    where: { id: sessionId },
    include: SESSION_INCLUDE,
  });

  if (!session || session.userId !== userId) return null;
  return session;
}

export async function listSessionsForUser(userId: string, status?: SessionStatus, limit?: number) {
  return db.workoutSession.findMany({
    where: { userId, status },
    include: SESSION_INCLUDE,
    orderBy: { startedAt: "desc" },
    take: limit,
  });
}

/** Used for the "resume an in-progress workout" banner — DB-backed, so it
 * survives refreshes and different devices, not just a client-side cache. */
export async function findActiveSessionForUser(userId: string) {
  return db.workoutSession.findFirst({
    where: { userId, status: "ACTIVE" },
    orderBy: { startedAt: "desc" },
  });
}

export async function cancelSession(userId: string, sessionId: string) {
  const session = await db.workoutSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== userId) return null;

  // Only an ACTIVE session can be discarded. Guarding on status in the write
  // itself (not just a prior read) also prevents a cancel racing a complete:
  // previously a COMPLETED session could be flipped to CANCELLED after its XP
  // was awarded, dropping it from history while the XP stayed on the account.
  const result = await db.workoutSession.updateMany({
    where: { id: sessionId, status: "ACTIVE" },
    data: { status: "CANCELLED", completedAt: new Date() },
  });
  return result.count > 0 ? session : null;
}

// completeSession was removed — completing a session now always goes
// through progressionService.completeSessionWithProgression, which owns
// the ACTIVE -> COMPLETED transition atomically alongside the XP/stat
// award. Having two separate ways to complete a session would let one
// bypass progression entirely — a single entry point closes that gap.

export async function logSet(userId: string, sessionId: string, input: LogSetInput) {
  const session = await db.workoutSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== userId) return null;
  // Closes an exploit path: sets can only be logged while the session is
  // still active — a completed session's rewards have already been
  // calculated and persisted, so post-hoc additions would silently
  // desync history from what was actually awarded.
  if (session.status !== "ACTIVE") return null;

  const sessionExercise = await db.sessionExercise.findUnique({
    where: { id: input.sessionExerciseId },
  });
  if (!sessionExercise || sessionExercise.sessionId !== sessionId) return null;

  // A set only counts as done once it has reps — an empty ticked set
  // would still earn the per-set base XP.
  if (input.completed && !hasReps(input.reps)) throw new SetValidationError(REPS_REQUIRED_MESSAGE);

  // Next number = highest existing + 1 (not the count): after deleting a
  // middle set, a count-based number would duplicate an existing one.
  // The SessionExercise row is locked first so two quick "Add set" taps are
  // numbered one after the other instead of both reading the same max.
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "SessionExercise" WHERE id = ${input.sessionExerciseId} FOR UPDATE`;
    const last = await tx.setEntry.aggregate({
      _max: { setNumber: true },
      where: { sessionExerciseId: input.sessionExerciseId },
    });
    const nextSetNumber = (last._max.setNumber ?? 0) + 1;

    return tx.setEntry.create({
      data: {
        sessionExerciseId: input.sessionExerciseId,
        setNumber: nextSetNumber,
        weight: input.weight,
        reps: input.reps,
        rpe: input.rpe,
        completed: input.completed ?? false,
        completedAt: input.completed ? new Date() : null,
      },
    });
  });
}

export async function updateSet(userId: string, sessionId: string, setId: string, input: UpdateSetInput) {
  const set = await db.setEntry.findUnique({
    where: { id: setId },
    include: { sessionExercise: { include: { session: true } } },
  });

  if (!set || set.sessionExercise.session.userId !== userId || set.sessionExercise.sessionId !== sessionId) {
    return null;
  }
  // Same rationale as logSet — editing sets after the session's rewards
  // were already calculated would let history drift from what was awarded.
  if (set.sessionExercise.session.status !== "ACTIVE") return null;

  // Check the set as it will be after this update, so clearing the reps of a
  // done set is refused too (the set row un-ticks it in the same request).
  const finalCompleted = input.completed ?? set.completed;
  const finalReps = input.reps !== undefined ? input.reps : set.reps;
  if (finalCompleted && !hasReps(finalReps)) throw new SetValidationError(REPS_REQUIRED_MESSAGE);

  return db.setEntry.update({
    where: { id: setId },
    data: {
      weight: input.weight,
      reps: input.reps,
      rpe: input.rpe,
      completed: input.completed,
      completedAt: input.completed ? new Date() : input.completed === false ? null : undefined,
    },
  });
}

export async function deleteSet(userId: string, sessionId: string, setId: string) {
  const set = await db.setEntry.findUnique({
    where: { id: setId },
    include: { sessionExercise: { include: { session: true } } },
  });

  if (!set || set.sessionExercise.session.userId !== userId || set.sessionExercise.sessionId !== sessionId) {
    return false;
  }
  if (set.sessionExercise.session.status !== "ACTIVE") return false;

  await db.setEntry.delete({ where: { id: setId } });
  return true;
}

/**
 * Most recent completed weight/reps for an exercise, from a session other
 * than the current one — powers "previous performance" during active
 * logging. Real data, not a placeholder: just the last completed set logged
 * for this exercise, most recent session first.
 */
export async function getLastPerformance(userId: string, exerciseId: string, excludeSessionId: string) {
  const lastSet = await db.setEntry.findFirst({
    where: {
      completed: true,
      sessionExercise: {
        exerciseId,
        sessionId: { not: excludeSessionId },
        session: { userId, status: "COMPLETED" },
      },
    },
    orderBy: { completedAt: "desc" },
  });

  return lastSet ? { weight: lastSet.weight, reps: lastSet.reps } : null;
}

// detectNewPersonalRecords (Phase 3's on-the-fly, weight-only detection)
// was removed — Phase 5 replaced it with a persisted PersonalRecord model
// (see progressionService.ts for detection, personalRecordService.ts for
// querying). Computing on read was a deliberate stopgap at the time; a
// permanent, queryable, multi-metric record needs to be a real row.

interface SessionSummaryInput {
  startedAt: Date;
  completedAt: Date | null;
  exercises: Array<{ sets: Array<{ completed: boolean; weight: number | null; reps: number | null }> }>;
}

/** Aggregate stats for the completed-session summary view. Structurally
 * typed (not tied to getSessionForUser's return type) so it can be reused
 * anywhere a session's exercises/sets are already loaded — e.g. the
 * history list, which fetches the same shape via listSessionsForUser. */
export function computeSessionSummary(session: SessionSummaryInput) {
  let totalSets = 0;
  let totalReps = 0;
  let totalVolume = 0;

  for (const ex of session.exercises) {
    for (const set of ex.sets) {
      if (!set.completed) continue;
      totalSets += 1;
      totalReps += set.reps ?? 0;
      totalVolume += (set.weight ?? 0) * (set.reps ?? 0);
    }
  }

  const durationSeconds =
    session.completedAt && session.startedAt
      ? Math.round((session.completedAt.getTime() - session.startedAt.getTime()) / 1000)
      : null;

  return { totalSets, totalReps, totalVolume, durationSeconds };
}
