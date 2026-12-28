import { withUser } from "@/lib/api";
import { giveUp, missionView, openMission, startMission } from "@/lib/game";

export const maxDuration = 60;

export async function GET() {
  return withUser(async (user) => ({ mission: await missionView(await openMission(user._id)) }));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withUser(async (user) => ({
    mission: await missionView(await startMission(user, body.mode === "daily" ? "daily" : "story")),
  }));
}

export async function DELETE() {
  return withUser(async (user) => {
    await giveUp(user._id);
    return { ok: true };
  });
}
