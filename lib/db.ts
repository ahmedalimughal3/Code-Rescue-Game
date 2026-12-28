import { MongoClient, type Db, type ObjectId } from "mongodb";
import type { Character } from "./scenes";
import type { Difficulty, Language, MissionMode, MissionStatus, Question } from "./types";

export interface UserDoc {
  _id: ObjectId;
  authId: string; // provider:providerAccountId
  name: string;
  email: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  stats: { xp: number; score: number; solved: number; failed: number; totalSolveMs: number };
  createdAt: Date;
}

export interface MissionDoc {
  _id: ObjectId;
  userId: ObjectId;
  questionSlug: string;
  difficulty: Difficulty;
  topic: string;
  mode: MissionMode;
  status: MissionStatus;
  open?: true; // set while briefing/active; one open mission per user
  replay: boolean; // already seen question: no points
  sceneId: string;
  characters: Character[];
  hero?: string;
  dateKey?: string;
  createdAt: Date;
  startedAt?: Date;
  expiresAt?: Date;
  lastRunAt?: Date;
  judging?: boolean;
  finishedAt?: Date;
  timeMs?: number;
  points?: number;
  language?: Language;
}

const globalForMongo = globalThis as unknown as { mongoDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  const client = await new MongoClient(uri).connect();
  const db = client.db(process.env.MONGODB_DB || "code_rescue");
  await Promise.all([
    db.collection("users").createIndex({ authId: 1 }, { unique: true }),
    db.collection("users").createIndex({ "stats.score": -1, "stats.totalSolveMs": 1 }),
    db.collection("questions").createIndex({ slug: 1 }, { unique: true }),
    db.collection("missions").createIndex({ userId: 1 }, { unique: true, partialFilterExpression: { open: true } }),
    db.collection("missions").createIndex({ userId: 1, dateKey: 1 }, { unique: true, partialFilterExpression: { mode: "daily" } }),
    db.collection("missions").createIndex({ mode: 1, dateKey: 1, status: 1, timeMs: 1 }),
  ]);
  return db;
}

export async function collections() {
  globalForMongo.mongoDb ??= connect().catch((e) => {
    globalForMongo.mongoDb = undefined;
    throw e;
  });
  const db = await globalForMongo.mongoDb;
  return {
    users: db.collection<UserDoc>("users"),
    missions: db.collection<MissionDoc>("missions"),
    questions: db.collection<Question>("questions"),
    daily: db.collection<{ _id: string; slug: string }>("daily"),
  };
}
