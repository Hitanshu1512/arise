import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSkillOverview } from "@/services/skillService";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const overview = await getSkillOverview(userId);
  if (!overview) return NextResponse.json({ error: "No character profile" }, { status: 404 });
  return NextResponse.json(overview);
}
