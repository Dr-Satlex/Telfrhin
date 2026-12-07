"use client";

import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { fetchLesson, fetchToken, type Lesson } from "@/lib/api";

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
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", height: "100vh" }}>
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
