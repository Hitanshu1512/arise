import { withUser } from "@/lib/api";
import { removeSquadMember } from "@/services/socialService";

export async function DELETE(_req: Request, { params }: { params: { id: string; username: string } }) {
  return withUser((userId) => removeSquadMember(userId, params.id, decodeURIComponent(params.username)));
}
