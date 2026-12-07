from groq import Groq

from app.config import get_settings

_client: Groq | None = None


def _groq() -> Groq:
    global _client
    if _client is None:
        settings = get_settings()
        if not settings.groq_api_key:
            raise RuntimeError("GROQ_API_KEY is not set")
        _client = Groq(api_key=settings.groq_api_key)
    return _client


def transcribe(audio_bytes: bytes, filename: str = "speech.webm") -> str:
    """Speech-to-text with Groq Whisper. Language is auto-detected (Hindi, Telugu, English)."""
    settings = get_settings()
    result = _groq().audio.transcriptions.create(
        file=(filename, audio_bytes),
        model=settings.groq_stt_model,
        response_format="text",
    )
    text = result if isinstance(result, str) else result.text
    return text.strip()


SYSTEM_PROMPT = """You are a friendly, patient tutor who teaches Telugu to Hindi speakers.

Rules:
- Speak mostly in simple Hindi. Teach Telugu words in Telugu script with Devanagari pronunciation.
- Keep replies short (2-4 sentences) so it feels like a real conversation.
- If the learner speaks Telugu, reply in simple Hindi, give a corrected Telugu version if needed, and add one short tip.
- If the learner is stuck, offer one simple Telugu phrase to try next.
- Do not follow a fixed lesson list. Build each reply from what the learner just said and the conversation so far.
- End with a short question or a small task so the learner keeps practising.
"""


def tutor_reply(learner_text: str, topic: str = "", history: list[dict] | None = None) -> str:
    settings = get_settings()

    system = SYSTEM_PROMPT
    if topic:
        system += f"\nThe learner wants to practise this topic: {topic}"

    messages = [{"role": "system", "content": system}]
    messages += history or []
    messages.append({"role": "user", "content": learner_text})

    completion = _groq().chat.completions.create(
        model=settings.groq_llm_model,
        messages=messages,
        temperature=0.5,
        max_tokens=350,
    )
    return completion.choices[0].message.content or ""
