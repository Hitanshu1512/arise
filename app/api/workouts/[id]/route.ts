import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateWorkoutSchema } from "@/lib/validation/workout";
import { getWorkoutForUser, updateWorkout, deleteWorkout } from "@/services/workoutService";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const workout = await getWorkoutForUser(userId, params.id);
  if (!workout) return NextResponse.json({ error: "Workout not found" }, { status: 404 });

  return NextResponse.json(workout);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = updateWorkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const workout = await updateWorkout(userId, params.id, parsed.data);
  if (!workout) return NextResponse.json({ error: "Workout not found" }, { status: 404 });

  return NextResponse.json(workout);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const deleted = await deleteWorkout(userId, params.id);
  if (!deleted) return NextResponse.json({ error: "Workout not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
