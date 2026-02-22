from openai import OpenAI
from config import OPENAI_API_KEY, LLM_MODEL

client = OpenAI(api_key=OPENAI_API_KEY)


def generate_answer(context_chunks, question):
    print("🔥 NEW GENERATOR ACTIVE")

    context = "\n".join(context_chunks)

    prompt = f"""
You are answering strictly from lecture slides.

Rules:
- Slides may contain short phrases or bullet points.
- If any relevant information about the question exists,
  you MUST form a concise definition using those phrases.
- Do NOT require full sentences.
- ONLY return "Not found in uploaded material."
  if the context contains zero relevant information.

Context:
{context}

Question:
{question}

Answer concisely:
"""

    response = client.chat.completions.create(
        model=LLM_MODEL,
        temperature=0,
        messages=[{"role": "user", "content": prompt}]
    )

    return response.choices[0].message.content.strip()
