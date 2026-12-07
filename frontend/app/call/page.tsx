"use client";

import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { fetchLesson, fetchToken, sendTutorTurn, type Lesson } from "@/lib/api";

function TutorPanel({ lessonId }: { lessonId: string }) {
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
          const res = await sendTutorTurn(blob, lessonId);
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
      setError("Microphone access was blocked. Allow it in your browser settings.");
    }
  }

  function stop() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  return (
    <div style={{ marginTop: 24, borderTop: "1px solid #334155", paddingTop: 16 }}>
      <h3 style={{ marginTop: 0 }}>Talk to the tutor</h3>

      {!recording ? (
        <button
          onClick={start}
          disabled={busy}
          style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#38bdf8", color: "#0f172a", fontWeight: 600, width: "100%" }}
        >
          🎤 Start speaking
        </button>
      ) : (
        <button
          onClick={stop}
          style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#f87171", color: "#0f172a", fontWeight: 600, width: "100%" }}
        >
          ■ Stop and send
        </button>
      )}

      {busy && <p style={{ opacity: 0.7 }}>Thinking…</p>}
      {error && <p style={{ color: "#f87171" }}>{error}</p>}

      {transcript && (
        <p style={{ marginTop: 12 }}>
          <strong>You said:</strong> {transcript}
        </p>
      )}
      {reply && (
        <p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
          <strong>Tutor:</strong> {reply}
        </p>
      )}
    </div>
  );
}

function CallInner() {
  const params = useSearchParams();
  const lessonId = params.get("lesson") ?? "greetings-1";
  const name = params.get("name") ?? "Learner";

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [conn, setConn] = useState<{ token: string; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const room = `lesson-${lessonId}`;
    Promise.all([fetchLesson(lessonId), fetchToken(room, name)])
      .then(([l, t]) => {
        setLesson(l);
        setConn({ token: t.token, url: t.url });
      })
      .catch((e: Error) => setError(e.message));
  }, [lessonId, name]);

  if (error) return <p style={{ padding: 32, color: "#f87171" }}>{error}</p>;
  if (!conn || !lesson) return <p style={{ padding: 32 }}>Connecting…</p>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", height: "100vh" }}>
      <div data-lk-theme="default" style={{ height: "100%" }}>
        <LiveKitRoom serverUrl={conn.url} token={conn.token} connect video audio style={{ height: "100%" }}>
          <VideoConference />
        </LiveKitRoom>
      </div>

      <aside style={{ padding: 20, borderLeft: "1px solid #334155", overflowY: "auto" }}>
        <h2 style={{ marginTop: 0 }}>{lesson.title}</h2>
        <p style={{ opacity: 0.8 }}>{lesson.goal}</p>
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 10 }}>
          {lesson.phrases.map((p) => (
            <li key={p.telugu} style={{ border: "1px solid #334155", borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 20 }}>{p.telugu}</div>
              <div style={{ opacity: 0.7 }}>{p.translit}</div>
              <div>{p.hindi}</div>
            </li>
          ))}
        </ul>

        <TutorPanel lessonId={lesson.id} />
      </aside>
    </div>
  );
}

export default function CallPage() {
  return (
    <Suspense fallback={<p style={{ padding: 32 }}>Loading…</p>}>
      <CallInner />
    </Suspense>
  );
}
