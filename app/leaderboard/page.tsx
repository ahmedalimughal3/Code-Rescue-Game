"use client";

import { useEffect, useState } from "react";
import { formatTime } from "@/lib/scoring";

interface Board {
  global: { name: string; level: number; score: number; solved: number; avgMs: number; github: string }[];
  daily: { name: string; timeMs: number; language: string }[];
}

export default function Leaderboard() {
  const [board, setBoard] = useState<Board | null>(null);
  const [tab, setTab] = useState<"global" | "daily">("global");

  useEffect(() => {
    const load = () => fetch("/api/leaderboard").then((r) => (r.ok ? r.json() : null)).then((d) => d && setBoard(d)).catch(() => {});
    load();
    const id = setInterval(() => document.visibilityState === "visible" && load(), 10_000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <h1>🌍 Live Leaderboard</h1>
      <div className="row">
        <button className={`btn ${tab === "global" ? "" : "ghost"}`} onClick={() => setTab("global")}>Global</button>
        <button className={`btn ${tab === "daily" ? "" : "ghost"}`} onClick={() => setTab("daily")}>Today's challenge</button>
      </div>
      <div className="card">
        {!board ? <p>Loading...</p> : tab === "global" ? (
          <table>
            <thead><tr><th>#</th><th>Player</th><th>Level</th><th>Score</th><th>Solved</th><th>Avg time</th></tr></thead>
            <tbody>
              {board.global.map((p, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer">{p.name}</a> : p.name}</td>
                  <td>{p.level}</td><td>{p.score}</td><td>{p.solved}</td><td>{formatTime(p.avgMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table>
            <thead><tr><th>#</th><th>Player</th><th>Time</th><th>Language</th></tr></thead>
            <tbody>
              {board.daily.map((p, i) => (
                <tr key={i}><td>{i + 1}</td><td>{p.name}</td><td>{formatTime(p.timeMs)}</td><td>{p.language}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
