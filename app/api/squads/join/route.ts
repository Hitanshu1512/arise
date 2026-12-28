import { withUser, readJson, str } from "@/lib/api";
import { joinSquad, SocialError } from "@/services/socialService";

export async function POST(req: Request) {
  const body = await readJson(req);
  return withUser(async (userId) => {
    const code = str(body.code)?.trim();
    if (!code) throw new SocialError("Missing invite code");
    return joinSquad(userId, code);
  });
}
