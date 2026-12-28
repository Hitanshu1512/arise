import { withUser } from "@/lib/api";
import { resetSquadInvite } from "@/services/socialService";

// Owner only: replaces the invite link; the old one stops working.
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  return withUser(async (userId) => ({ code: await resetSquadInvite(userId, params.id) }));
}
