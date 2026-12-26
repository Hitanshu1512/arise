import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateSessionSchema } from "@/lib/validation/session";
import { getSessionForUser, cancelSession } from "@/services/sessionService";
import { completeSessionWithProgression } from "@/services/progressionService";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const workoutSession = await getSessionForUser(userId, params.id);
  if (!workoutSession) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  return NextResponse.json(workoutSession);
}

// Handles both "complete" and "cancel" as a small action union — both are
// just status transitions on the same resource, not distinct sub-resources.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = updateSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  if (parsed.data.action === "complete") {
    const result = await completeSessionWithProgression(userId, params.id);
    if (!result) return NextResponse.json({ error: "Session not found or not active" }, { status: 404 });
    return NextResponse.json(result);
  }

  if (parsed.data.action === "cancel") {
    const result = await cancelSession(userId, params.id);
    if (!result) return NextResponse.json({ error: "Session not found" }, { status: 404 });
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "No action specified" }, { status: 400 });
}
