import { redirect } from "next/navigation";
import { currentUser } from "@/auth";
import { collections, type MissionDoc } from "@/lib/db";
import { formatTime, levelFor, xpForLevel } from "@/lib/scoring";

function summary(list: MissionDoc[]) {
  const solved = list.filter((m) => m.status === "solved");
  return {
    rate: list.length ? Math.round((solved.length / list.length) * 100) : 0,
    avgMs: solved.length ? solved.reduce((t, m) => t + (m.timeMs ?? 0), 0) / solved.length : 0,
  };
}

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/");
  const { missions } = await collections();
  const history = await missions.find({ userId: user._id, status: { $in: ["solved", "failed"] } }).sort({ finishedAt: -1 }).limit(500).toArray();

  const level = levelFor(user.stats.xp);
  const floor = xpForLevel(level);
  const progress = ((user.stats.xp - floor) / (xpForLevel(level + 1) - floor)) * 100;

  const recent = summary(history.slice(0, 10));
  const before = summary(history.slice(10, 20));
  const change = history.length >= 20 ? recent.rate - before.rate : null;

  const WEEK = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const weeks = Array.from({ length: 8 }, (_, i) =>
    history.filter((m) => m.status === "solved" && Math.floor((now - m.finishedAt!.getTime()) / WEEK) === 7 - i).length,
  );
  const max = Math.max(1, ...weeks);

  const topics = [...new Set(history.map((m) => m.topic))].map((topic) => {
    const list = history.filter((m) => m.topic === topic);
    return { topic, total: list.length, ...summary(list) };
  });

  const overall = summary(history);
  const cards = [
    ["Level", level],
    ["Score", user.stats.score],
    ["Solved", user.stats.solved],
    ["Success rate", `${overall.rate}%`],
    ["Avg time", overall.avgMs ? formatTime(overall.avgMs) : "-"],
  ];

  return (
    <>
      <h1>{user.name} ka dashboard</h1>
      <div className="grid">
        {cards.map(([label, value]) => (
          <div key={label} className="card center">
            <small>{label}</small>
            <h2>{value}</h2>
          </div>
        ))}
      </div>
      <div className="card">
        <p>Level {level} → {level + 1}: {user.stats.xp} / {xpForLevel(level + 1)} XP</p>
        <div className="bar"><i style={{ width: `${progress}%` }} /></div>
      </div>
      <div className="card">
        <h3>Improvement</h3>
        <p>
          {change === null
            ? "Comparison ke liye 20 missions mukammal karein."
            : `Aakhri 10 missions: ${recent.rate}% success (pichle 10 se ${change >= 0 ? "+" : ""}${change}%)`}
        </p>
        <div className="chart">
          {weeks.map((count, i) => (
            <div key={i}>
              <span>{count}</span>
              <i style={{ height: `${(count / max) * 100}px` }} />
              <small>{i === 7 ? "now" : `-${7 - i}w`}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Topic strength</h3>
        {!topics.length && <p>Abhi koi mission mukammal nahi hua.</p>}
        {topics.map((t) => (
          <div key={t.topic}>
            <p>{t.topic}: {t.rate}% ({t.total} missions)</p>
            <div className="bar"><i style={{ width: `${t.rate}%` }} /></div>
          </div>
        ))}
      </div>
    </>
  );
}
