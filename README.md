# Hindi → Telugu Video Tutor (Starter)

A starter project for a video-call based Telugu tutor for Hindi speakers.

- **backend/** Python + FastAPI. Issues LiveKit tokens, runs Groq Whisper (speech-to-text) and Groq LLM (tutor replies).
- **frontend/** Next.js + TypeScript. Joins a LiveKit video room and talks to the backend.

## Prerequisites

- Python 3.11+
- Node.js 20+
- A Groq API key: https://console.groq.com
- A LiveKit project (URL, API key, API secret): https://cloud.livekit.io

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

1. Add a LiveKit **Agent** worker so the AI tutor speaks in the call.
2. Add a TTS provider for Telugu audio (Sarvam AI Bulbul is a strong option).
3. Add pronunciation scoring as a later phase.
4. Add user accounts and progress storage (Postgres or Supabase).
