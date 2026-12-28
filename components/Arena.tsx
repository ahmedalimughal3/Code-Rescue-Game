"use client";

import Editor from "@monaco-editor/react";
import { useCallback, useEffect, useState } from "react";
import type { MissionView } from "@/lib/game";
import { LANGUAGES } from "@/lib/languages";
import { MISSION_MS, formatTime } from "@/lib/scoring";
import type { Language } from "@/lib/types";

interface Result {
  ok: boolean;
  solved: boolean;
  passed: number;
  total: number;
  output: string;
  error: string | null;
  points: number;
  timeMs: number;
}

async function api(url: string, method = "GET", body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

const starters = () => Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, v.starter])) as Record<Language, string>;

export default function Arena() {
  const [mission, setMission] = useState<MissionView | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [language, setLanguage] = useState<Language>("javascript");
  const [codes, setCodes] = useState(starters);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback((m: MissionView | null) => {
    setMission(m);
    if (m?.status === "active") setDeadline(Date.now() + m.msLeft);
  }, []);

  const act = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    api("/api/mission").then((d) => load(d.mission)).catch((e) => setError(e.message));
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const start = (mode: "story" | "daily") =>
    act(async () => {
      const d = await api("/api/mission", "POST", { mode });
      setResult(null);
      setCodes(starters());
      load(d.mission);
    });

  const send = (final: boolean) =>
    act(async () => setResult(await api("/api/mission/submit", "POST", { code: codes[language], language, final })));

  const menu = (
    <div className="row center">
      <button className="btn" disabled={busy} onClick={() => start("story")}>Naya mission</button>
      <button className="btn ghost" disabled={busy} onClick={() => start("daily")}>Daily challenge</button>
    </div>
  );

  if (!mission) {
    return (
      <section className="hero">
        <h1>Tayyar ho?</h1>
        {menu}
        {error && <p className="bad">{error}</p>}
      </section>
    );
  }

  const { scene, characters, question } = mission;
  const msLeft = mission.status === "active" ? Math.max(0, deadline - now) : MISSION_MS;
  const solved = result?.solved === true;
  const lost = mission.status === "active" && msLeft === 0 && !solved;
  const danger = 1 - msLeft / MISSION_MS;

  return (
    <>
      <div className={`scene ${solved ? "won" : ""} ${lost ? "lost" : ""}`} style={{ "--hazard": scene.color } as React.CSSProperties}>
        <div className="scene-head">
          <strong>{scene.title}</strong>
          <span>{mission.mode === "daily" ? "Daily · " : ""}{mission.difficulty}</span>
          {mission.status === "active" && !solved && <span className={`timer ${msLeft < 60000 ? "bad" : ""}`}>⏱ {formatTime(msLeft)}</span>}
        </div>
        <p>{scene.story}</p>
        <div className="stage">
          <div className="water" style={{ height: `${solved ? 0 : 10 + danger * 70}%` }} />
          {characters.map((c) => (
            <button
              key={c.name}
              className={`character ${mission.hero === c.name ? "picked" : ""} ${mission.hero && mission.hero !== c.name ? "other" : ""}`}
              disabled={busy || mission.status !== "briefing"}
              onClick={() => act(async () => load((await api("/api/mission/begin", "POST", { hero: c.name })).mission))}
            >
              <span>{c.avatar}</span>
              {c.name}
            </button>
          ))}
          <span className="hazard">{solved ? "✨" : scene.hazard}</span>
        </div>
        {mission.status === "briefing" && <p className="center">Kisko bachana hai? Character par click karo, timer shuru ho jayega.</p>}
        {mission.replay && <p className="center">Yeh question aap pehle dekh chuke hain, is par points nahi milenge.</p>}
        {solved && <h2 className="good center">🎉 {mission.hero} bach gaya! +{result.points} points · {formatTime(result.timeMs)}</h2>}
        {lost && <h2 className="bad center">💥 Time khatam! {mission.hero} ko nahi bacha sake.</h2>}
        {(solved || lost) && menu}
      </div>

      {error && <p className="bad">{error}</p>}

      {question && (
        <div className="split">
          <article className="card">
            <h2>{question.title}</h2>
            <small>{question.topic}</small>
            <p>{question.statement}</p>
            <p><b>Input:</b> {question.inputFormat}</p>
            <p><b>Output:</b> {question.outputFormat}</p>
            {question.samples.map((s, i) => (
              <div key={i} className="sample">
                <pre>{s.input}</pre>
                <pre>{s.output}</pre>
              </div>
            ))}
          </article>
          <div className="card">
            <div className="row">
              <select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                {Object.entries(LANGUAGES).map(([id, l]) => <option key={id} value={id}>{l.label}</option>)}
              </select>
              <button className="btn ghost" disabled={busy || solved || lost} onClick={() => send(false)}>Run samples</button>
              <button className="btn" disabled={busy || solved || lost} onClick={() => send(true)}>{busy ? "Checking..." : "Submit"}</button>
              {!solved && !lost && (
                <button
                  className="btn ghost"
                  disabled={busy}
                  onClick={() => confirm("Mission chhorna hai?") && act(async () => { await api("/api/mission", "DELETE"); setMission(null); setResult(null); })}
                >
                  Give up
                </button>
              )}
            </div>
            <Editor
              height="420px"
              theme="vs-dark"
              language={LANGUAGES[language].monaco}
              value={codes[language]}
              onChange={(v) => setCodes((c) => ({ ...c, [language]: v ?? "" }))}
              options={{ minimap: { enabled: false }, fontSize: 14 }}
            />
            {result && (
              <div>
                <p className={result.ok ? "good" : "bad"}>{result.passed}/{result.total} tests pass</p>
                {result.error && <pre>{result.error}</pre>}
                {result.output && <pre>Aap ka output: {result.output}</pre>}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
