import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateTimezoneSchema, updateWeightUnitSchema } from "@/lib/validation/profile";
import { updateUserTimezone, updateWeightUnit } from "@/services/characterService";

// Account settings: { timezone } or { weightUnit }, one per request.
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);

  if (body && typeof body === "object" && "weightUnit" in body) {
    const parsed = updateWeightUnitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    return NextResponse.json(await updateWeightUnit(userId, parsed.data.weightUnit));
  }

  const parsed = updateTimezoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  return NextResponse.json(await updateUserTimezone(userId, parsed.data.timezone));
}
