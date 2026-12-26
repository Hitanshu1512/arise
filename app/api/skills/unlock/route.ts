import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { unlockSkillSchema } from "@/lib/validation/skill";
import { unlockSkill } from "@/services/skillService";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const parsed = unlockSkillSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const result = await unlockSkill(userId, parsed.data.nodeKey);
  if (result.ok) return NextResponse.json(result);
  if (result.error === "NOT_FOUND") return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  if (result.error === "NO_CHARACTER") return NextResponse.json({ error: "No character profile" }, { status: 404 });
  return NextResponse.json({ error: "Requirements not met", blockers: result.blockers }, { status: 409 });
}
