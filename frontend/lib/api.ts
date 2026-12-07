export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ChatMessage = { role: "user" | "assistant"; content: string };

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
    throw new Error(`Backend returned error ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

export function sendTutorTurn(
  audio: Blob,
  topic: string,
  history: ChatMessage[]
): Promise<{ transcript: string; reply: string }> {
  const form = new FormData();
  form.append("audio", audio, "speech.webm");
  form.append("topic", topic);
  form.append("history", JSON.stringify(history.slice(-10)));
  return request<{ transcript: string; reply: string }>("/api/tutor/turn", {
    method: "POST",
    body: form,
  });
}

export function fetchToken(room: string, name: string): Promise<{ token: string; url: string; room: string }> {
  const params = new URLSearchParams({ room, name });
  return request<{ token: string; url: string; room: string }>(`/api/token?${params}`);
}
