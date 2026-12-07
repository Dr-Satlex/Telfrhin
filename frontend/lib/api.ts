"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { fetchLesson, fetchLessons, sendTutorTurn, type Lesson, type LessonSummary } from "@/lib/api";

const card: CSSProperties = { border: "1px solid #334155", borderRadius: 12, padding: 16 };

function bigButton(color: string): CSSProperties {
  return {
    padding: "14px 16px",
    borderRadius: 10,
    border: "none",
    background: color,
    color: "#0f172a",
    fontWeight: 700,
    fontSize: 18,
    width: "100%",
  };
}

function TutorScreen({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
        setBusy(true);
        try {
          const res = await sendTutorTurn(blob, lesson.id);
          setTranscript(res.transcript);
          setReply(res.reply);
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setError("Microphone access was blocked. Allow it in your browser settings and try again.");
    }
  }

  function stop() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  return (
    <div>
      <button
        onClick={onBack}
        style={{ background: "none", border: "none", color: "#38bdf8", fontSize: 16, padding: 0, marginBottom: 16 }}
      >
        ← Back to lessons
      </button>

      <h2 style={{ marginTop: 0 }}>{lesson.title}</h2>
      <p style={{ opacity: 0.8 }}>{lesson.goal}</p>

      <section style={{ ...card, marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Speak to the tutor</h3>
        {!recording ? (
          <button onClick={start} disabled={busy} style={bigButton("#38bdf8")}>
            🎤 Start speaking
          </button>
        ) : (
          <button onClick={stop} style={bigButton("#f87171")}>
            ■ Stop and send
          </button>
        )}
        {busy && <p style={{ opacity: 0.7 }}>Thinking…</p>}
        {error && <p style={{ color: "#f87171", whiteSpace: "pre-wrap" }}>{error}</p>}
        {transcript && (
          <p>
            <strong>You said:</strong> {transcript}
          </p>
        )}
        {reply && (
          <p style={{ whiteSpace: "pre-wrap" }}>
            <strong>Tutor:</strong> {reply}
          </p>
        )}
      </section>

      <section style={{ ...card, marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Phrases to practise</h3>
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 10 }}>
          {lesson.phrases.map((p) => (
            <li key={p.telugu} style={{ border: "1px solid #334155", borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 20 }}>{p.telugu}</div>
              <div style={{ opacity: 0.7 }}>{p.translit}</div>
              <div>{p.hindi}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function HomePage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLessons()
      .then(setLessons)
      .catch((e: Error) => setError(e.message));
  }, []);

  async function pick(id: string) {
    setError(null);
    try {
      setLesson(await fetchLesson(id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1 style={{ marginBottom: 4 }}>తెలుగు నేర్చుకోండి · Learn Telugu</h1>
      <p style={{ marginTop: 0, opacity: 0.8 }}>
        Speak Telugu and get instant corrections from your tutor, who explains in Hindi.
      </p>

      {error && <p style={{ color: "#f87171", whiteSpace: "pre-wrap" }}>{error}</p>}

      {lesson ? (
        <TutorScreen lesson={lesson} onBack={() => setLesson(null)} />
      ) : (
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 12, marginTop: 24 }}>
          {lessons.map((l) => (
            <li key={l.id} style={card}>
              <strong>{l.title}</strong>
              <p style={{ opacity: 0.8 }}>{l.goal}</p>
              <button onClick={() => pick(l.id)} style={bigButton("#38bdf8")}>
                Start lesson
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
          }
