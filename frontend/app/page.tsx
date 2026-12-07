"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchLessons, type LessonSummary } from "@/lib/api";

export default function HomePage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLessons()
      .then((l) => setLessons(l))
      .catch(() => setError("Backend not reachable. Is it running on port 8000?"));
  }, []);

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 32 }}>
      <h1>తెలుగు నేర్చుకోండి · Learn Telugu</h1>
      <p>Practice speaking Telugu with a tutor who explains in Hindi.</p>

      <label style={{ display: "block", marginTop: 24 }}>
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ravi"
          style={{ display: "block", width: "100%", padding: 10, marginTop: 6, borderRadius: 8, border: "1px solid #334155", background: "#1e293b", color: "inherit" }}
        />
      </label>

      <h2 style={{ marginTop: 32 }}>Lessons</h2>
      {error && <p style={{ color: "#f87171" }}>{error}</p>}
      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 12 }}>
        {lessons.map((l) => (
          <li key={l.id} style={{ border: "1px solid #334155", borderRadius: 12, padding: 16 }}>
            <strong>{l.title}</strong>
            <p style={{ margin: "6px 0 12px", opacity: 0.8 }}>{l.goal}</p>
            <Link
              href={`/call?lesson=${encodeURIComponent(l.id)}&name=${encodeURIComponent(name || "Learner")}`}
              style={{ color: "#38bdf8" }}
            >
              Start call →
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
