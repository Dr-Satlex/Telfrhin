"""Lesson content. Instructions are in Hindi; target phrases are in Telugu.

Telugu script is shown with Devanagari transliteration for beginners.
Extend this list or move it to a database later.
"""

LESSONS = [
    {
        "id": "greetings-1",
        "title": "नमस्ते — Greetings",
        "goal": "Greet someone and introduce yourself",
        "phrases": [
            {"telugu": "నమస్కారం", "translit": "नमस्कारं", "hindi": "नमस्ते (सम्मानपूर्वक)"},
            {"telugu": "ఎలా ఉన్నారు?", "translit": "एला उन्नारु?", "hindi": "आप कैसे हैं?"},
            {"telugu": "బాగున్నాను", "translit": "बागुन्नानु", "hindi": "मैं ठीक हूँ"},
            {"telugu": "నా పేరు ... ", "translit": "ना पेरु ...", "hindi": "मेरा नाम ... है"},
        ],
    },
    {
        "id": "numbers-1",
        "title": "సంఖ్యలు — Numbers 1–5",
        "goal": "Count from one to five",
        "phrases": [
            {"telugu": "ఒకటి", "translit": "ओकटि", "hindi": "एक"},
            {"telugu": "రెండు", "translit": "रेंडु", "hindi": "दो"},
            {"telugu": "మూడు", "translit": "मूडु", "hindi": "तीन"},
            {"telugu": "నాలుగు", "translit": "नालुगु", "hindi": "चार"},
            {"telugu": "ఐదు", "translit": "ऐदु", "hindi": "पाँच"},
        ],
    },
]


def get_lesson(lesson_id: str) -> dict | None:
    return next((l for l in LESSONS if l["id"] == lesson_id), None)
