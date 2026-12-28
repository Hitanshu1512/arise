import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SocialError } from "@/services/socialService";

/** Runs a route handler for the signed-in user: 401 when signed out, and a
 * SocialError becomes its status and message. */
export async function withUser(handler: (userId: string) => Promise<unknown>) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  try {
    const result = await handler(userId);
    return result instanceof NextResponse ? result : NextResponse.json(result ?? { ok: true });
  } catch (err) {
    if (err instanceof SocialError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const str = (v: unknown) => (typeof v === "string" ? v : undefined);
