import type { Difficulty } from "./types";

export const MISSION_MS = 5 * 60 * 1000;
export const COOLDOWN_MS = 5000;

const BASE: Record<Difficulty, number> = { easy: 100, medium: 200, hard: 300 };

/** Base points by difficulty + 1 point for every 3 seconds left. */
export function scoreFor(difficulty: Difficulty, timeMs: number): number {
  const secondsLeft = Math.max(0, Math.floor((MISSION_MS - timeMs) / 1000));
  return BASE[difficulty] + Math.floor(secondsLeft / 3);
}

/** Level 2 at 100 XP, level 3 at 400, level 4 at 900 ... */
export function levelFor(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

export function xpForLevel(level: number): number {
  return (level - 1) ** 2 * 100;
}

export function difficultyFor(level: number): Difficulty {
  if (level <= 2) return "easy";
  if (level <= 4) return "medium";
  return "hard";
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
