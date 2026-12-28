import { withUser } from "@/lib/api";
import { leaveSquad } from "@/services/socialService";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  return withUser((userId) => leaveSquad(userId, params.id));
}
