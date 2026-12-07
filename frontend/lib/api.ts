export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type LessonSummary = { id: string; title: string; goal: string };

export type Phrase = { telugu: string; translit: string; hindi: string };

export type Lesson = LessonSummary & { phrases: Phrase[] };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  } catch {
    throw new Error(
      `Could not reach the backend at ${API_URL}. Check that it is awake and that CORS_ORIGINS in Render is exactly https://telfrhin.vercel.app`
    );
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Backend returned error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

export function fetchLessons(): Promise<LessonSummary[]> {
  return request<LessonSummary[]>("/api/lessons");
}

export function fetchLesson(id: string): Promise<Lesson> {
  return request<Lesson>(`/api/lessons/${id}`);
}

export function fetchToken(room: string, name: string): Promise<{ token: string; url: string; room: string }> {
  const params = new URLSearchParams({ room, name });
  return request<{ token: string; url: string; room: string }>(`/api/token?${params}`);
}

export function sendTutorTurn(audio: Blob, lessonId: string): Promise<{ transcript: string; reply: string }> {
  const form = new FormData();
  form.append("audio", audio, "speech.webm");
  form.append("lesson_id", lessonId);
  return request<{ transcript: string; reply: string }>("/api/tutor/turn", { method: "POST", body: form });
}
