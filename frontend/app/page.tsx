"use client";

import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import { sendTutorTurn, type ChatMessage } from "@/lib/api";

const card: CSSProperties = {
  border: "1px solid #334155",
  borderRadius: 12,
  padding: 16,
  marginTop: 16,
};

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

function speak(text: string, lang = "hi-IN") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export default function TutorPage() {
  const [topic, setTopic] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readAloud, setReadAloud] = useState(false);

  // Refs hold the latest values, so the recorder's stop handler never reads stale state.
  const topicRef = useRef("");
  const readAloudRef = useRef(false);
  const historyRef = useRef<ChatMessage[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  function addMessage(m: ChatMessage) {
    historyRef.current = [...historyRef.current, m];
    setMessages(historyRef.current);
  }

  function onTopicChange(value: string) {
    setTopic(value);
    topicRef.current = value;
  }

  function toggleReadAloud() {
    const next = !readAloudRef.current;
    readAloudRef.current = next;
    setReadAloud(next);
    if (!next) stopSpeaking();
  }

  async function start() {
    setError(null);
    stopSpeaking();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Microphone access was blocked. Allow it in your browser settings and try again.");
      return;
    }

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
        const res = await sendTutorTurn(blob, topicRef.current, historyRef.current);
        addMessage({ role: "user", content: res.transcript });
        addMessage({ role: "assistant", content: res.reply });
        if (readAloudRef.current) speak(res.reply);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    };

    recorder.start();
    recorderRef.current = recorder;
    setRecording(true);
  }

  function stop() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  function clearChat() {
    historyRef.current = [];
    setMessages([]);
    setError(null);
    stopSpeaking();
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1 style={{ marginBottom: 4 }}>తెలుగు నేర్చుకోండి · Learn Telugu</h1>
      <p style={{ marginTop: 0, opacity: 0.8 }}>
        Speak with your AI tutor. It explains in Hindi and teaches you Telugu as you talk.
      </p>

      <section style={card}>
        <label style={{ display: "block" }}>
          Topic (optional)
          <input
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            placeholder="e.g. ordering food, asking directions"
            style={{
              display: "block",
              width: "100%",
              padding: 10,
              marginTop: 6,
              borderRadius: 8,
              border: "1px solid #334155",
              background: "#1e293b",
              color: "inherit",
              boxSizing: "border-box",
            }}
          />
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, cursor: "pointer" }}>
          <input type="checkbox" checked={readAloud} onChange={toggleReadAloud} style={{ width: 20, height: 20 }} />
          🔊 Read replies aloud
        </label>
      </section>

      <section style={card}>
        {!recording ? (
          <button onClick={start} disabled={busy} style={bigButton("#38bdf8")}>
            🎤 Start speaking
          </button>
        ) : (
          <button onClick={stop} style={bigButton("#f87171")}>
            ■ Stop and send
          </button>
        )}
        {busy && <p style={{ opacity: 0.7 }}>Tutor is thinking…</p>}
        {error && <p style={{ color: "#f87171", whiteSpace: "pre-wrap" }}>{error}</p>}
      </section>

      <section style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Conversation</h2>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              style={{ background: "none", border: "none", color: "#38bdf8", fontSize: 16 }}
            >
              Clear
            </button>
          )}
        </div>

        {messages.length === 0 ? (
          <p style={{ opacity: 0.7 }}>
            Tap “Start speaking” and say hello, for example “नमस्ते”.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === "user" ? "end" : "start",
                  background: m.role === "user" ? "#1e3a5f" : "#1e293b",
                  padding: 12,
                  borderRadius: 12,
                  maxWidth: "85%",
                  whiteSpace: "pre-wrap",
                }}
              >
                <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 4 }}>
                  {m.role === "user" ? "You" : "Tutor"}
                </div>
                {m.content}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
