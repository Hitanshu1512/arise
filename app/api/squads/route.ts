import { NextResponse } from "next/server";
import { withUser, readJson, str } from "@/lib/api";
import { createSquad, listMySquads } from "@/services/socialService";

export async function GET() {
  return withUser((userId) => listMySquads(userId));
}

export async function POST(req: Request) {
  const body = await readJson(req);
  return withUser(async (userId) => NextResponse.json(await createSquad(userId, str(body.name) ?? ""), { status: 201 }));
}
