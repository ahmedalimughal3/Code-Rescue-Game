"use client";

import { useState } from "react";

const FIELDS = [
  ["name", "Naam", "text"],
  ["email", "Email", "email"],
  ["linkedin", "LinkedIn link", "url"],
  ["github", "GitHub link", "url"],
  ["portfolio", "Portfolio link", "url"],
] as const;

export default function ProfileForm({ initial }: { initial: Record<(typeof FIELDS)[number][0], string> }) {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setMessage(res.ok ? "Profile save ho gaya ✅" : data.error);
  }

  return (
    <form className="card form" onSubmit={save}>
      <h1>Aap ka profile</h1>
      {FIELDS.map(([key, label, type]) => (
        <label key={key}>
          {label}
          <input type={type} value={form[key]} required={key === "name" || key === "email"} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </label>
      ))}
      <button className="btn">Save</button>
      {message && <p>{message}</p>}
    </form>
  );
}
