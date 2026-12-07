import json
import re
import uuid

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.services import groq_service, livekit_service

app = FastAPI(title="Telugu Tutor API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/token")
def get_token(room: str, name: str = "Learner"):
    """Issue a LiveKit token for the video room. Room names are sanitized."""
    safe_room = re.sub(r"[^a-zA-Z0-9_-]", "", room)[:64]
    if not safe_room:
        raise HTTPException(status_code=400, detail="Invalid room name")
    identity = f"learner-{uuid.uuid4().hex[:8]}"
    try:
        token = livekit_service.create_join_token(room=safe_room, identity=identity, name=name[:40])
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {"token": token, "url": get_settings().livekit_url, "room": safe_room}


def parse_history(raw: str) -> list[dict]:
    """Keep only well-formed user/assistant messages, and the last 10 of them."""
    try:
        items = json.loads(raw or "[]")
    except json.JSONDecodeError:
        return []
    if not isinstance(items, list):
        return []
    clean = []
    for item in items:
        if (
            isinstance(item, dict)
            and item.get("role") in ("user", "assistant")
            and isinstance(item.get("content"), str)
        ):
            clean.append({"role": item["role"], "content": item["content"][:1000]})
    return clean[-10:]


@app.post("/api/tutor/turn")
async def tutor_turn(
    audio: UploadFile = File(...),
    topic: str = Form(""),
    history: str = Form("[]"),
):
    """One turn: learner audio -> transcript -> tutor reply."""
    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio")
    if len(audio_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio too large (max 10 MB)")

    try:
        transcript = groq_service.transcribe(audio_bytes, filename=audio.filename or "speech.webm")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Speech step failed: {e}")

    if not transcript:
        raise HTTPException(status_code=400, detail="No speech detected. Try again, a little closer to the phone.")

    try:
        reply = groq_service.tutor_reply(
            transcript,
            topic=topic.strip()[:200],
            history=parse_history(history),
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Tutor step failed: {e}")

    return {"transcript": transcript, "reply": reply}
