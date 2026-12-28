import { withUser, readJson } from "@/lib/api";
import { getSharingSettings, updateSharingSettings } from "@/services/socialService";

export async function GET() {
  return withUser((userId) => getSharingSettings(userId));
}

export async function PATCH(req: Request) {
  const body = await readJson(req);
  return withUser((userId) => updateSharingSettings(userId, body as Record<string, boolean>));
}
