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


def transcribe(audio_bytes: bytes, filename: str = "speech.webm", language: str = "hi") -> str:
    """Speech-to-text with Groq Whisper. The learner mostly speaks Hindi."""
    settings = get_settings()
    result = _groq().audio.transcriptions.create(
        file=(filename, audio_bytes),
        model=settings.groq_stt_model,
        language=language,
        response_format="text",
    )
    return result if isinstance(result, str) else result.text


SYSTEM_PROMPT = """You are a friendly Telugu tutor for Hindi speakers.

Rules:
- Explain in simple Hindi. Give Telugu words in Telugu script with Devanagari transliteration.
- Keep replies short (2-4 sentences), like a real conversation.
- If the learner's Telugu attempt is wrong, gently correct it and show the right form.
- If the learner speaks Hindi, reply in Hindi and guide them to the Telugu phrase.
- Stay on the current lesson's goal unless the learner asks otherwise.
"""


def tutor_reply(learner_text: str, lesson: dict | None, history: list[dict] | None = None) -> str:
    settings = get_settings()

    context = ""
    if lesson:
        phrases = "\n".join(
            f"- {p['telugu']} ({p['translit']}) = {p['hindi']}" for p in lesson["phrases"]
        )
        context = (
            f"Current lesson: {lesson['title']}\n"
            f"Goal: {lesson['goal']}\n"
            f"Target phrases:\n{phrases}"
        )

    messages = [{"role": "system", "content": SYSTEM_PROMPT + "\n" + context}]
    messages += history or []
    messages.append({"role": "user", "content": learner_text})

    completion = _groq().chat.completions.create(
        model=settings.groq_llm_model,
        messages=messages,
        temperature=0.4,
        max_tokens=300,
    )
    return completion.choices[0].message.content or ""
