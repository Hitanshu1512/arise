import { NextResponse } from "next/server";
import { listExercises } from "@/services/exerciseService";
import { listExercisesQuerySchema } from "@/lib/validation/exercise";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const parsed = listExercisesQuerySchema.safeParse({
    category: searchParams.get("category") ?? undefined,
    muscleGroup: searchParams.get("muscleGroup") ?? undefined,
    equipment: searchParams.get("equipment") ?? undefined,
    difficulty: searchParams.get("difficulty") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const exercises = await listExercises(parsed.data);
  return NextResponse.json(exercises);
}
