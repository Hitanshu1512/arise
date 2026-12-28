import { withUser } from "@/lib/api";
import { searchUsers } from "@/services/socialService";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return withUser((userId) => searchUsers(userId, q.slice(0, 40)));
}
