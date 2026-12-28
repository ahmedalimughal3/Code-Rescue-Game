import { ObjectId } from "mongodb";
import { BANK } from "@/data/bank";
import expected from "@/data/expected.json";
import { collections, type MissionDoc, type UserDoc } from "./db";
import { generateQuestion } from "./generator";
import { judge } from "./runner";
import { COOLDOWN_MS, MISSION_MS, difficultyFor, levelFor, scoreFor } from "./scoring";
import { randomSetup, SCENES } from "./scenes";
import type { Difficulty, Language, MissionMode, Question } from "./types";

export class GameError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export const todayKey = () => new Date().toISOString().slice(0, 10); // UTC day

let seeded = false;
async function ensureSeed() {
  if (seeded) return;
  const { questions } = await collections();
  const answers = expected as Record<string, string[]>;
  await questions.bulkWrite(
    BANK.map(({ samples, hidden, solution, ...rest }) => ({
      updateOne: {
        filter: { slug: rest.slug },
        update: {
          $set: {
            ...rest,
            sampleCount: samples.length,
            tests: [...samples, ...hidden.map((input, i) => ({ input, output: answers[rest.slug][i] }))],
            source: "seed" as const,
          },
        },
        upsert: true,
      },
    })),
  );
  seeded = true;
}

async function randomQuestion(filter: object): Promise<Question | null> {
  const { questions } = await collections();
  const [doc] = await questions.aggregate<Question>([{ $match: filter }, { $sample: { size: 1 } }]).toArray();
  return doc ?? null;
}

async function seenSlugs(userId: ObjectId): Promise<string[]> {
  const { missions } = await collections();
  return missions.distinct("questionSlug", { userId, startedAt: { $exists: true } });
}

async function dailyQuestion(): Promise<Question> {
  const { daily, questions } = await collections();
  const key = todayKey();
  let entry = await daily.findOne({ _id: key });
  if (!entry) {
    const used = await daily.distinct("slug");
    const pick = (await randomQuestion({ difficulty: "medium", slug: { $nin: used } })) ?? (await randomQuestion({ difficulty: "medium" }));
    await daily.updateOne({ _id: key }, { $setOnInsert: { slug: pick!.slug } }, { upsert: true });
    entry = await daily.findOne({ _id: key });
  }
  return (await questions.findOne({ slug: entry!.slug }))!;
}

async function storyQuestion(userId: ObjectId, difficulty: Difficulty) {
  const { daily } = await collections();
  const seen = await seenSlugs(userId);
  const today = await daily.findOne({ _id: todayKey() });
  const exclude = today ? [...seen, today.slug] : seen;
  const fresh =
    (await randomQuestion({ difficulty, slug: { $nin: exclude } })) ??
    (await generateQuestion(difficulty)) ??
    (await randomQuestion({ slug: { $nin: exclude } }));
  if (fresh) return { question: fresh, replay: false };
  return { question: (await randomQuestion({ difficulty }))!, replay: true };
}

async function fail(mission: MissionDoc) {
  const { missions, users } = await collections();
  const res = await missions.updateOne(
    { _id: mission._id, open: true },
    { $set: { status: "failed", finishedAt: new Date() }, $unset: { open: "", judging: "" } },
  );
  if (res.modifiedCount) await users.updateOne({ _id: mission.userId }, { $inc: { "stats.failed": 1 } });
}

/** The open mission, after closing it if its timer ran out. */
export async function openMission(userId: ObjectId): Promise<MissionDoc | null> {
  const { missions } = await collections();
  const mission = await missions.findOne({ userId, open: true });
  if (!mission) return null;
  const stillJudging = mission.judging && mission.lastRunAt && Date.now() - mission.lastRunAt.getTime() < 120_000;
  if (mission.status === "active" && mission.expiresAt!.getTime() < Date.now() && !stillJudging) {
    await fail(mission);
    return null;
  }
  return mission;
}

export async function startMission(user: UserDoc, mode: MissionMode): Promise<MissionDoc> {
  await ensureSeed();
  const { missions } = await collections();
  const current = await openMission(user._id);
  if (current?.status === "active") return current;
  if (current) await missions.deleteOne({ _id: current._id, status: "briefing" });

  const dateKey = mode === "daily" ? todayKey() : undefined;
  if (dateKey && (await missions.findOne({ userId: user._id, dateKey, mode: "daily" }))) {
    throw new GameError("You've already completed today's daily challenge. Come back tomorrow!");
  }
  const picked = dateKey
    ? await dailyQuestion().then(async (question) => ({ question, replay: (await seenSlugs(user._id)).includes(question.slug) }))
    : await storyQuestion(user._id, difficultyFor(levelFor(user.stats.xp)));
  const last = await missions.find({ userId: user._id }).sort({ createdAt: -1 }).limit(1).next();

  const mission: MissionDoc = {
    _id: new ObjectId(),
    userId: user._id,
    questionSlug: picked.question.slug,
    difficulty: picked.question.difficulty,
    topic: picked.question.topic,
    mode,
    status: "briefing",
    open: true,
    replay: picked.replay,
    ...randomSetup(last?.sceneId),
    ...(dateKey ? { dateKey } : {}),
    createdAt: new Date(),
  };
  await missions.insertOne(mission);
  return mission;
}

export async function beginMission(userId: ObjectId, hero: string): Promise<MissionDoc> {
  const { missions } = await collections();
  const mission = await openMission(userId);
  if (!mission || mission.status !== "briefing") throw new GameError("No new mission is available");
  if (!mission.characters.some((c) => c.name === hero)) throw new GameError("Invalid character");
  const startedAt = new Date();
  const update = { status: "active" as const, hero, startedAt, expiresAt: new Date(startedAt.getTime() + MISSION_MS) };
  await missions.updateOne({ _id: mission._id, status: "briefing" }, { $set: update });
  return (await missions.findOne({ _id: mission._id }))!;
}

export async function giveUp(userId: ObjectId) {
  const mission = await openMission(userId);
  if (mission?.status === "active") await fail(mission);
}

export async function submit(userId: ObjectId, code: string, language: Language, final: boolean) {
  const receivedAt = new Date();
  const { missions, users, questions } = await collections();
  const mission = await openMission(userId);
  if (!mission || mission.status !== "active" || receivedAt > mission.expiresAt!) throw new GameError("Time is up or the mission has ended", 409);

  const lock = await missions.updateOne(
    {
      _id: mission._id,
      open: true,
      $and: [
        { $or: [{ lastRunAt: { $exists: false } }, { lastRunAt: { $lt: new Date(receivedAt.getTime() - COOLDOWN_MS) } }] },
        { $or: [{ judging: { $ne: true } }, { lastRunAt: { $lt: new Date(receivedAt.getTime() - 120_000) } }] },
      ],
    },
    { $set: { lastRunAt: receivedAt, judging: true } },
  );
  if (!lock.modifiedCount) throw new GameError("Wait a moment; the previous run hasn't finished (5 sec)", 429);

  try {
    const question = (await questions.findOne({ slug: mission.questionSlug }))!;
    const tests = final ? question.tests : question.tests.slice(0, question.sampleCount);
    const verdict = await judge(code, language, tests);
    // Details of hidden tests are never sent to the player.
    const hidden = verdict.failedIndex !== null && verdict.failedIndex >= question.sampleCount;
    const result = { ...verdict, output: hidden ? "" : verdict.output, error: hidden && verdict.error ? "An error occurred in a hidden test" : verdict.error };
    if (!final || !verdict.ok) return { ...result, solved: false, points: 0, timeMs: 0 };

    const timeMs = receivedAt.getTime() - mission.startedAt!.getTime();
    const points = mission.replay ? 0 : scoreFor(mission.difficulty, timeMs);
    const done = await missions.updateOne(
      { _id: mission._id, open: true },
      { $set: { status: "solved", finishedAt: new Date(), timeMs, points, language }, $unset: { open: "" } },
    );
    if (done.modifiedCount && !mission.replay) {
      await users.updateOne(
        { _id: userId },
        { $inc: { "stats.solved": 1, "stats.score": points, "stats.xp": points, "stats.totalSolveMs": timeMs } },
      );
    }
    return { ...result, solved: true, points, timeMs };
  } finally {
    await missions.updateOne({ _id: mission._id }, { $unset: { judging: "" } });
  }
}

/** Only what the browser is allowed to see. */
export async function missionView(mission: MissionDoc | null) {
  if (!mission) return null;
  const { questions } = await collections();
  const question = mission.status === "briefing" ? null : await questions.findOne({ slug: mission.questionSlug });
  return {
    id: mission._id.toString(),
    mode: mission.mode,
    status: mission.status,
    difficulty: mission.difficulty,
    hero: mission.hero ?? null,
    replay: mission.replay,
    characters: mission.characters,
    scene: SCENES.find((s) => s.id === mission.sceneId)!,
    msLeft: mission.expiresAt ? Math.max(0, mission.expiresAt.getTime() - Date.now()) : MISSION_MS,
    question: question && {
      title: question.title,
      topic: question.topic,
      statement: question.statement,
      inputFormat: question.inputFormat,
      outputFormat: question.outputFormat,
      samples: question.tests.slice(0, question.sampleCount),
    },
  };
}

export type MissionView = NonNullable<Awaited<ReturnType<typeof missionView>>>;
