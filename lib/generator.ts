import { createHash } from "node:crypto";
import { collections } from "./db";
import { isLocalJudge, runCode } from "./runner";
import type { Difficulty, Question, TestCase } from "./types";

const TOPICS = ["arrays", "strings", "hashing", "stack", "queue", "sorting", "binary search", "dynamic programming", "graphs", "greedy", "math", "two pointers"];

/** AI code only ever runs on the sandboxed judge, never on your machine. */
export function canGenerate(): boolean {
  return Boolean(process.env.GEMINI_API_KEY) && !isLocalJudge();
}

async function askGemini(difficulty: Difficulty, topic: string, avoid: string[]) {
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const prompt = `Create one new ${difficulty} coding problem about ${topic}. Write the statement in simple Roman Urdu.
The program reads stdin and prints one deterministic answer to stdout. Keep inputs small.
Do not repeat these titles: ${avoid.join(", ")}.
Return only JSON: {"title":string,"statement":string,"inputFormat":string,"outputFormat":string,
"inputs":string[] (8 different valid stdin inputs including edge cases, first 2 are simple),
"solution":string (efficient Python 3),"bruteForce":string (independent, simple brute-force Python 3)}`;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}

/** A question is saved only if two independent solutions agree on every input. */
export async function generateQuestion(difficulty: Difficulty): Promise<Question | null> {
  if (!canGenerate()) return null;
  try {
    const { questions } = await collections();
    const recent = await questions.find({ source: "ai" }).sort({ _id: -1 }).limit(30).toArray();
    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const raw = await askGemini(difficulty, topic, recent.map((r) => r.title));
    const text = [raw.title, raw.statement, raw.inputFormat, raw.outputFormat, raw.solution, raw.bruteForce];
    if (!text.every((v) => typeof v === "string" && v) || !Array.isArray(raw.inputs)) return null;
    const inputs: string[] = [...new Set<string>(raw.inputs.filter((v: unknown) => typeof v === "string"))].slice(0, 8);
    if (inputs.length < 5) return null;

    const tests: TestCase[] = [];
    for (const input of inputs) {
      const a = await runCode(raw.solution, "python", input);
      const b = await runCode(raw.bruteForce, "python", input);
      if (a.error || b.error || !a.stdout.trim() || a.stdout.trimEnd() !== b.stdout.trimEnd()) return null;
      tests.push({ input, output: a.stdout.trimEnd() });
    }
    const question: Question = {
      slug: "ai-" + createHash("sha1").update(raw.statement).digest("hex").slice(0, 12),
      title: raw.title.slice(0, 80),
      difficulty,
      topic,
      statement: raw.statement,
      inputFormat: raw.inputFormat,
      outputFormat: raw.outputFormat,
      sampleCount: 2,
      tests,
      source: "ai",
    };
    await questions.insertOne({ ...question });
    return question;
  } catch (e) {
    console.error("Question generation failed:", e);
    return null;
  }
}
