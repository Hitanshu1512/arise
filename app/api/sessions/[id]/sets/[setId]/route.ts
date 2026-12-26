import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateSetSchema } from "@/lib/validation/session";
import { updateSet, deleteSet } from "@/services/sessionService";

export async function PATCH(req: Request, { params }: { params: { id: string; setId: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = updateSetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const set = await updateSet(userId, params.id, params.setId, parsed.data);
  if (!set) return NextResponse.json({ error: "Set not found" }, { status: 404 });

  return NextResponse.json(set);
}

export async function DELETE(_req: Request, { params }: { params: { id: string; setId: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const deleted = await deleteSet(userId, params.id, params.setId);
  if (!deleted) return NextResponse.json({ error: "Set not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
