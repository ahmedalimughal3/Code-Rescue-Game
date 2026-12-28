import { NextResponse } from "next/server";
import { collections } from "@/lib/db";
import { todayKey } from "@/lib/game";
import { levelFor } from "@/lib/scoring";

export const dynamic = "force-dynamic";

// Public: only name, level and public profile links. Never email.
export async function GET() {
  const { users, missions } = await collections();
  const top = await users.find({ "stats.score": { $gt: 0 } }).sort({ "stats.score": -1, "stats.totalSolveMs": 1 }).limit(50).toArray();
  const global = top.map((u) => ({
    name: u.name,
    level: levelFor(u.stats.xp),
    score: u.stats.score,
    solved: u.stats.solved,
    avgMs: u.stats.solved ? u.stats.totalSolveMs / u.stats.solved : 0,
    github: u.github || "",
  }));
  const daily = await missions
    .aggregate([
      { $match: { mode: "daily", dateKey: todayKey(), status: "solved" } },
      { $sort: { timeMs: 1 } },
      { $limit: 50 },
      { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
      { $unwind: "$user" },
      { $project: { _id: 0, timeMs: 1, language: 1, name: "$user.name" } },
    ])
    .toArray();
  return NextResponse.json({ global, daily });
}
