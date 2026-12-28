import { withUser } from "@/lib/api";
import { getFeed } from "@/services/socialService";

export async function GET(req: Request) {
  const before = new URL(req.url).searchParams.get("before");
  const date = before ? new Date(before) : undefined;
  return withUser((userId) => getFeed(userId, date && !Number.isNaN(date.getTime()) ? date : undefined));
}
