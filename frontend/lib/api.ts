export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type LessonSummary = { id: string; title: string; goal: string };

export type Phrase = { telugu: string; translit: string; hindi: string };

export type Lesson = LessonSummary & { phrases: Phrase[] };

export async function fetchLessons(): Promise<LessonSummary[]> {
  const res = await fetch(`${API_URL}/api/lessons`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load lessons");
  return res.json();
}

export async function fetchLesson(id: string): Promise<Lesson> {
  const res = await fetch(`${API_URL}/api/lessons/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load lesson");
  return res.json();
}

export async function fetchToken(room: string, name: string): Promise<{ token: string; url: string; room: string }> {
  const params = new URLSearchParams({ room, name });
  const res = await fetch(`${API_URL}/api/token?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to get call token");
  return res.json();
}

export async function sendTutorTurn(
  audio: Blob,
  lessonId: string
): Promise<{ transcript: string; reply: string }> {
  const form = new FormData();
  form.append("audio", audio, "speech.webm");
  form.append("lesson_id", lessonId);
  const res = await fetch(`${API_URL}/api/tutor/turn`, { method: "POST", body: form });
  if (!res.ok) throw new Error("Tutor request failed");
  return res.json();
}
