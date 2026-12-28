import { withUser } from "@/lib/api";
import { deleteSquad } from "@/services/socialService";

// Owner only: deletes the squad for everyone. Members' own activity is kept.
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return withUser((userId) => deleteSquad(userId, params.id));
}
