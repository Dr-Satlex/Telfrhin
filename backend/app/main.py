import re
import uuid

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.lessons import LESSONS, get_lesson
from app.services import groq_service, livekit_service

app = FastAPI(title="Telugu Tutor API", version="0.1.0")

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


@app.get("/api/lessons")
def list_lessons():
    return [{"id": l["id"], "title": l["title"], "goal": l["goal"]} for l in LESSONS]


@app.get("/api/lessons/{lesson_id}")
def read_lesson(lesson_id: str):
    lesson = get_lesson(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return lesson


@app.get("/api/token")
def get_token(room: str, name: str = "Learner"):
    """Issue a LiveKit token for joining a room. Room names are sanitized."""
    safe_room = re.sub(r"[^a-zA-Z0-9_-]", "", room)[:64]
    if not safe_room:
        raise HTTPException(status_code=400, detail="Invalid room name")
    identity = f"learner-{uuid.uuid4().hex[:8]}"
    try:
        token = livekit_service.create_join_token(room=safe_room, identity=identity, name=name[:40])
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {"token": token, "url": get_settings().livekit_url, "room": safe_room}


@app.post("/api/tutor/turn")
async def tutor_turn(
    audio: UploadFile = File(...),
    lesson_id: str = Form(...),
):
    """One conversation turn: learner audio → transcript → tutor reply text."""
    lesson = get_lesson(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio")
    if len(audio_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio too large (max 10 MB)")

    try:
        transcript = groq_service.transcribe(audio_bytes, filename=audio.filename or "speech.webm")
        reply = groq_service.tutor_reply(transcript, lesson)
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {"transcript": transcript, "reply": reply}
