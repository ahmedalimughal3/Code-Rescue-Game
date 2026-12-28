import { withUser } from "@/lib/api";
import { beginMission, missionView } from "@/lib/game";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withUser(async (user) => ({ mission: await missionView(await beginMission(user._id, String(body.hero))) }));
}
