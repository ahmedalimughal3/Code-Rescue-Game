"use client";

import Editor from "@monaco-editor/react";
import { useState } from "react";
import { DEMO_QUESTION } from "@/lib/demo";
import { LANGUAGES } from "@/lib/languages";
import type { Language } from "@/lib/types";

interface Result {
  ok: boolean;
  solved: boolean;
  passed: number;
  total: number;
  output: string;
  error: string | null;
}

const starters = () => Object.fromEntries(Object.entries(LANGUAGES).map(([key, value]) => [key, value.starter])) as Record<Language, string>;

export default function DemoArena() {
  const [language, setLanguage] = useState<Language>("javascript");
  const [codes, setCodes] = useState(starters);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (final: boolean) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/demo/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codes[language], language, final }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="card">
        <h2>{DEMO_QUESTION.title}</h2>
        <small>{DEMO_QUESTION.topic}</small>
        <p>{DEMO_QUESTION.statement}</p>
        <p><b>Input:</b> {DEMO_QUESTION.inputFormat}</p>
        <p><b>Output:</b> {DEMO_QUESTION.outputFormat}</p>
        {DEMO_QUESTION.samples.map((sample, index) => (
          <div className="sample" key={index}>
            <pre>{sample.input}</pre>
            <pre>{sample.output}</pre>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="row">
          <select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
            {Object.entries(LANGUAGES).map(([id, info]) => <option key={id} value={id}>{info.label}</option>)}
          </select>
          <button className="btn ghost" disabled={busy} onClick={() => run(false)}>Run samples</button>
          <button className="btn" disabled={busy} onClick={() => run(true)}>{busy ? "Checking..." : "Submit demo"}</button>
        </div>
        <Editor
          height="420px"
          theme="vs-dark"
          language={LANGUAGES[language].monaco}
          value={codes[language]}
          onChange={(value) => setCodes((current) => ({ ...current, [language]: value ?? "" }))}
          options={{ minimap: { enabled: false }, fontSize: 14 }}
        />
        {error && <p className="bad">{error}</p>}
        {result && (
          <div>
            <p className={result.ok ? "good" : "bad"}>{result.passed}/{result.total} tests pass</p>
            {result.solved && <p className="good">Demo mission complete! It wasn't saved to your profile or the leaderboard.</p>}
            {result.error && <pre>{result.error}</pre>}
            {result.output && <pre>Your output: {result.output}</pre>}
          </div>
        )}
      </div>
    </>
  );
}
