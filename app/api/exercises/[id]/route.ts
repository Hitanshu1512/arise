import { NextResponse } from "next/server";
import { getExerciseById } from "@/services/exerciseService";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const exercise = await getExerciseById(params.id);

  if (!exercise) {
    return NextResponse.json({ error: "Exercise not found" }, { status: 404 });
  }

  return NextResponse.json(exercise);
}
