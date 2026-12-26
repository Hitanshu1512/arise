import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { equipTitleSchema } from "@/lib/validation/skill";
import { equipTitle } from "@/services/skillService";

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const parsed = equipTitleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const result = await equipTitle(userId, parsed.data.title);
  if (result.ok) return NextResponse.json(result);
  if (result.error === "NO_CHARACTER") return NextResponse.json({ error: "No character profile" }, { status: 404 });
  return NextResponse.json({ error: "You haven't earned that title yet" }, { status: 403 });
}
