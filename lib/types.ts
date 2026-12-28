export type Difficulty = "easy" | "medium" | "hard";
export type Language = "javascript" | "typescript" | "python" | "java" | "cpp";

export interface TestCase {
  input: string;
  output: string;
}

export interface Question {
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  sampleCount: number; // first N tests are visible to the player
  tests: TestCase[];
  source: "seed" | "ai";
}

export type MissionMode = "story" | "daily";
export type MissionStatus = "briefing" | "active" | "solved" | "failed";
