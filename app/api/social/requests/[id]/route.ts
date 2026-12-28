import { withUser, readJson } from "@/lib/api";
import { respondToRequest, cancelRequest, SocialError } from "@/services/socialService";

// Accept or decline a request sent to you.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await readJson(req);
  return withUser(async (userId) => {
    if (typeof body.accept !== "boolean") throw new SocialError("accept must be true or false");
    await respondToRequest(userId, params.id, body.accept);
  });
}

// Cancel a request you sent.
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return withUser((userId) => cancelRequest(userId, params.id));
}
