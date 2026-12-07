# Hindi → Telugu Video Tutor (Starter)

A starter project for a video-call based Telugu tutor for Hindi speakers.

- **backend/** Python + FastAPI. Issues LiveKit tokens, runs Groq Whisper (speech-to-text) and Groq LLM (tutor replies).
- **frontend/** Next.js + TypeScript. Joins a LiveKit video room and talks to the backend.

## Prerequisites

- Python 3.11+
- Node.js 20+
- A Groq API key: https://console.groq.com
- A LiveKit project (URL, API key, API secret): https://cloud.livekit.io

## 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then fill in your keys
uvicorn app.main:app --reload --port 8000
```

Check: http://localhost:8000/docs

## 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local # set NEXT_PUBLIC_API_URL
npm run dev
```

Open http://localhost:3000, enter your name, and join a call.

## Project layout

```
backend/
  app/
    main.py                 FastAPI routes
    config.py               Environment settings
    lessons.py              Lesson content (Hindi instructions, Telugu targets)
    services/
      groq_service.py       Whisper transcription + tutor LLM reply
      livekit_service.py    LiveKit access token generation
frontend/
  app/
    page.tsx                Landing page: name + lesson selection
    call/page.tsx           Video call room
    layout.tsx
```

## Next steps

1. Add a LiveKit **Agent** worker (`livekit-agents`) so the AI tutor speaks in the call, with VAD → Whisper → Groq LLM → TTS.
2. Add a TTS provider for Telugu audio (Sarvam AI Bulbul is a strong option for Indian languages).
3. Add pronunciation scoring as a later phase.
4. Add user accounts and progress storage (Postgres or Supabase).
