import { withUser } from "@/lib/api";
import { setKudos } from "@/services/socialService";

export async function PUT(_req: Request, { params }: { params: { id: string } }) {
  return withUser(async (userId) => ({ kudosCount: await setKudos(userId, params.id, true) }));
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return withUser(async (userId) => ({ kudosCount: await setKudos(userId, params.id, false) }));
}
