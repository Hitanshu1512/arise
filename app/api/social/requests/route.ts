import { withUser, readJson, str } from "@/lib/api";
import { sendFriendRequest, SocialError } from "@/services/socialService";

// Send a friend request by username or invite code.
export async function POST(req: Request) {
  const body = await readJson(req);
  return withUser(async (userId) => {
    const username = str(body.username)?.trim();
    const inviteCode = str(body.inviteCode)?.trim();
    if (!username && !inviteCode) throw new SocialError("Give a username or an invite code");
    return sendFriendRequest(userId, { username, inviteCode });
  });
}
