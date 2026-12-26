import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { findActiveSessionForUser } from "@/services/sessionService";

// Used by the resume-session banner (in the shared app layout) to check for
// an in-progress workout without loading the full session payload.
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const active = await findActiveSessionForUser(userId);
  return NextResponse.json(active);
}
