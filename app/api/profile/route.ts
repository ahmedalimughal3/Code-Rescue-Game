import { withUser } from "@/lib/api";
import { collections } from "@/lib/db";
import { parseProfile } from "@/lib/validate";
import { GameError } from "@/lib/game";

export async function PUT(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withUser(async (user) => {
    const parsed = parseProfile(body);
    if ("error" in parsed) throw new GameError(parsed.error);
    const { users } = await collections();
    await users.updateOne({ _id: user._id }, { $set: parsed.value });
    return { ok: true };
  });
}
