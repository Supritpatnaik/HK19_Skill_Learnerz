from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
import os, json, re

load_dotenv()

client = OpenAI(
    api_key=os.getenv("OPENROUTER_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)

app = FastAPI(title="AI Learning Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TopicRequest(BaseModel):
    topic: str


SYSTEM_PROMPT = """You are an AI Learning Engine. Return ONLY valid JSON — no markdown, no extra text.

Return this exact structure:
{
  "mind_map": {
    "name": "TOPIC NAME IN CAPS",
    "children": [
      {
        "name": "Major Heading 1",
        "children": [
          {
            "name": "Subheading 1.1",
            "children": [
              {"name": "Key point or fact", "children": []},
              {"name": "Definition: brief definition", "children": []},
              {"name": "Example: concrete example", "children": []}
            ]
          },
          {
            "name": "Subheading 1.2",
            "children": [
              {"name": "Key point", "children": []}
            ]
          }
        ]
      }
    ]
  },
  "flashcards": [
    {"question": "...", "answer": "..."}
  ]
}

Rules:
- mind_map must have 5-7 top-level children (major headings)
- Each major heading must have 2-4 subheadings
- Each subheading must have 2-4 leaf notes (keep them SHORT, max 8 words each)
- flashcards: exactly 15 items — definitions, concepts, application questions, quick recall
- Return ONLY the JSON object, nothing else
"""


@app.post("/generate")
async def generate(request: TopicRequest):
    topic = request.topic.strip()
    if not topic:
        raise HTTPException(status_code=400, detail="Topic cannot be empty.")

    try:
        response = client.chat.completions.create(
            model="openai/gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": f"Topic: {topic}"},
            ],
            temperature=0.7,
            max_tokens=3500,
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        data = json.loads(raw)

        mind_map = data.get("mind_map", {})
        flashcards_raw = data.get("flashcards", [])

        cleaned_cards = []
        for card in flashcards_raw:
            q = card.get("question") or card.get("q") or card.get("Q", "")
            a = card.get("answer") or card.get("a") or card.get("A", "")
            if q and a:
                cleaned_cards.append({"question": q.strip(), "answer": a.strip()})

        return {"topic": topic, "mind_map": mind_map, "flashcards": cleaned_cards}

    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"JSON parse error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}
