import { withUser, readJson } from "@/lib/api";
import { getOrCreateInviteCode } from "@/services/socialService";

export async function GET() {
  return withUser(async (userId) => ({ code: await getOrCreateInviteCode(userId) }));
}

// { reset: true } makes a new link; the old one stops working.
export async function POST(req: Request) {
  const body = await readJson(req);
  return withUser(async (userId) => ({ code: await getOrCreateInviteCode(userId, body.reset === true) }));
}
