import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCharacterForUser } from "@/services/characterService";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const character = await getCharacterForUser(userId);

  if (!character) {
    return NextResponse.json({ error: "No character profile found" }, { status: 404 });
  }

  return NextResponse.json(character);
}
