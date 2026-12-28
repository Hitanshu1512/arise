import { withUser } from "@/lib/api";
import { removeFriend } from "@/services/socialService";

export async function DELETE(_req: Request, { params }: { params: { username: string } }) {
  return withUser((userId) => removeFriend(userId, decodeURIComponent(params.username)));
}
