import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logSetSchema } from "@/lib/validation/session";
import { SetValidationError, logSet } from "@/services/sessionService";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = logSetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  let set;
  try {
    set = await logSet(userId, params.id, parsed.data);
  } catch (err) {
    if (err instanceof SetValidationError) return NextResponse.json({ error: err.message }, { status: 400 });
    throw err;
  }
  if (!set) return NextResponse.json({ error: "Session or exercise not found" }, { status: 404 });

  return NextResponse.json(set, { status: 201 });
}
