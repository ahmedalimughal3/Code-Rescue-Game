import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LANGUAGES } from "./languages";
import type { Language, TestCase } from "./types";

export interface RunResult {
  stdout: string;
  error: string | null;
}

export interface Verdict {
  passed: number;
  total: number;
  ok: boolean;
  failedIndex: number | null;
  output: string;
  error: string | null;
}

const clean = (s: string) => s.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();
const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
const unb64 = (s: string | null | undefined) => (s ? Buffer.from(s, "base64").toString("utf8") : "");

async function runJudge0(code: string, language: Language, stdin: string): Promise<RunResult> {
  const url = process.env.JUDGE_API_URL;
  if (!url) throw new Error("JUDGE_API_URL is not set");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const key = process.env.JUDGE_API_KEY;
  const host = process.env.JUDGE_API_HOST;
  if (key && host) {
    headers["X-RapidAPI-Key"] = key;
    headers["X-RapidAPI-Host"] = host;
  } else if (key) {
    headers["X-Auth-Token"] = key;
  }
  const res = await fetch(`${url.replace(/\/$/, "")}/submissions?base64_encoded=true&wait=true`, {
    method: "POST",
    headers,
    body: JSON.stringify({ language_id: LANGUAGES[language].judge0Id, source_code: b64(code), stdin: b64(stdin) }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Judge error ${res.status}`);
  const data = await res.json();
  if (data.status?.id === 3) return { stdout: unb64(data.stdout), error: null };
  const detail = unb64(data.compile_output) || unb64(data.stderr) || data.status?.description || "Run failed";
  return { stdout: unb64(data.stdout), error: detail };
}

function exec(cmd: string, args: string[], cwd: string, stdin: string, timeout: number): Promise<RunResult> {
  return new Promise((resolve) => {
    // Child gets only PATH, so player code cannot read your secrets from env.
    const env = { PATH: process.env.PATH ?? "", SystemRoot: process.env.SystemRoot ?? "" } as unknown as NodeJS.ProcessEnv;
    const child = execFile(cmd, args, { cwd, env, timeout, maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
      if (!err) return resolve({ stdout, error: null });
      resolve({ stdout, error: err.killed ? "Time limit exceeded" : stderr || err.message });
    });
    child.stdin?.on("error", () => {});
    child.stdin?.end(stdin);
  });
}

/** NOT a sandbox. For development on your own computer only. */
async function runLocal(code: string, language: Language, stdin: string): Promise<RunResult> {
  const dir = await mkdtemp(join(tmpdir(), "rescue-"));
  try {
    const file = { javascript: "main.cjs", typescript: "main.cts", python: "main.py", java: "Main.java", cpp: "main.cpp" }[language];
    await writeFile(join(dir, file), code);
    if (language === "javascript") return await exec("node", [file], dir, stdin, 5000);
    if (language === "typescript") return await exec("node", ["--experimental-strip-types", "--no-warnings", file], dir, stdin, 5000);
    if (language === "python") return await exec(process.platform === "win32" ? "python" : "python3", [file], dir, stdin, 5000);
    const compile = language === "java"
      ? await exec("javac", [file], dir, "", 20000)
      : await exec("g++", ["-O2", "-std=c++17", file, "-o", "main.exe"], dir, "", 20000);
    if (compile.error) return compile;
    return language === "java"
      ? await exec("java", ["Main"], dir, stdin, 5000)
      : await exec(join(dir, "main.exe"), [], dir, stdin, 5000);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export function isLocalJudge(): boolean {
  return process.env.JUDGE_PROVIDER === "local";
}

export async function runCode(code: string, language: Language, stdin: string): Promise<RunResult> {
  if (isLocalJudge()) {
    if (process.env.NODE_ENV === "production") throw new Error("Local judge is disabled in production");
    return runLocal(code, language, stdin);
  }
  return runJudge0(code, language, stdin);
}

/** Runs tests one by one and stops at the first failure (saves judge quota). */
export async function judge(code: string, language: Language, tests: TestCase[]): Promise<Verdict> {
  for (let i = 0; i < tests.length; i++) {
    const result = await runCode(code, language, tests[i].input);
    if (result.error || clean(result.stdout) !== clean(tests[i].output)) {
      return { passed: i, total: tests.length, ok: false, failedIndex: i, output: result.stdout.slice(0, 2000), error: result.error?.slice(0, 2000) ?? null };
    }
  }
  return { passed: tests.length, total: tests.length, ok: true, failedIndex: null, output: "", error: null };
}
