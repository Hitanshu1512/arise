import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { addLibraryWorkout } from "@/services/libraryService";

// POST /api/library/:key — copy a starter workout into the user's workouts.
export async function POST(_req: Request, { params }: { params: { key: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const workout = await addLibraryWorkout(userId, params.key);
  if (!workout) return NextResponse.json({ error: "Starter workout not found" }, { status: 404 });
  return NextResponse.json({ id: workout.id }, { status: 201 });
}
