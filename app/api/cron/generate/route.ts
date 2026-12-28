import { NextResponse } from "next/server";
import { collections } from "@/lib/db";
import { generateQuestion } from "@/lib/generator";
import type { Difficulty } from "@/lib/types";

export const maxDuration = 60;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { questions } = await collections();
  const levels: Difficulty[] = ["easy", "medium", "hard"];
  const counts = await Promise.all(levels.map((difficulty) => questions.countDocuments({ difficulty })));
  const question = await generateQuestion(levels[counts.indexOf(Math.min(...counts))]);
  return NextResponse.json({ created: question?.slug ?? null });
}
