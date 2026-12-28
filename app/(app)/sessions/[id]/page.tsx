import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getSessionForUser,
  getLastPerformance,
  computeSessionSummary,
} from "@/services/sessionService";
import { getExistingProgressionResult } from "@/services/progressionService";
import { getPersonalRecordsForSession } from "@/services/personalRecordService";
import { getUserTimezone, getWeightUnit } from "@/services/characterService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { ActiveSessionView } from "@/components/session/ActiveSessionView";
import { SessionSummary } from "@/components/session/SessionSummary";

// Same route renders two very different views depending on session status —
// this keeps "resume an in-progress session" and "view a past session"
// unified under one URL rather than needing two separate routes that both
// have to know how to identify the same session.
export default async function SessionPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const workoutSession = await getSessionForUser(userId, params.id);

  if (!workoutSession) {
    return <ErrorMessage message="This workout session doesn't exist." />;
  }

  if (workoutSession.status === "CANCELLED") {
    return <ErrorMessage message="This workout session was discarded and has no logged data." />;
  }

  if (workoutSession.status === "ACTIVE") {
    const exercisesWithHistory = await Promise.all(
      workoutSession.exercises.map(async (ex) => ({
        id: ex.id,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exercise.name,
        targetSets: ex.targetSets,
        targetRepsMin: ex.targetRepsMin,
        targetRepsMax: ex.targetRepsMax,
        targetWeight: ex.targetWeight,
        notes: ex.notes,
        sets: ex.sets,
        previousPerformance: await getLastPerformance(userId, ex.exerciseId, workoutSession.id),
      }))
    );

    return (
      <ActiveSessionView
        sessionId={workoutSession.id}
        workoutName={workoutSession.workoutName}
        startedAt={workoutSession.startedAt.toISOString()}
        exercises={exercisesWithHistory}
      />
    );
  }

  // COMPLETED
  const summary = computeSessionSummary(workoutSession);
  const personalRecords = await getPersonalRecordsForSession(userId, workoutSession.id);
  const progression = await getExistingProgressionResult(userId, workoutSession.id);
  const [timeZone, unit] = await Promise.all([getUserTimezone(userId), getWeightUnit(userId)]);

  return (
    <SessionSummary
      unit={unit}
      workoutName={workoutSession.workoutName}
      startedAt={workoutSession.startedAt.toISOString()}
      timeZone={timeZone}
      completedAt={workoutSession.completedAt?.toISOString() ?? null}
      totalSets={summary.totalSets}
      totalReps={summary.totalReps}
      totalVolume={summary.totalVolume}
      durationSeconds={summary.durationSeconds}
      personalRecords={personalRecords}
      progression={progression}
      exercises={workoutSession.exercises.map((ex) => ({
        id: ex.id,
        exerciseName: ex.exercise.name,
        notes: ex.notes,
        sets: ex.sets,
      }))}
    />
  );
}
