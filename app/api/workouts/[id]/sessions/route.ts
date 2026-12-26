import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { startSession, findActiveSessionForUser } from "@/services/sessionService";

// Starts a new session from this workout template. If the user already has
// an active session (any workout), reject rather than silently allowing two
// concurrent in-progress sessions — that would make "resume" ambiguous.
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const existingActive = await findActiveSessionForUser(userId);
  if (existingActive) {
    return NextResponse.json(
      { error: "You already have an active workout session.", activeSessionId: existingActive.id },
      { status: 409 }
    );
  }

  const workoutSession = await startSession(userId, params.id);
  if (!workoutSession) return NextResponse.json({ error: "Workout not found" }, { status: 404 });

  return NextResponse.json(workoutSession, { status: 201 });
}
