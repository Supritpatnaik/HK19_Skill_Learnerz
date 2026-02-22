import os
import json
import re
from flask import request, jsonify
from core.pipeline import RAGPipeline
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

pipeline = RAGPipeline()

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
- flashcards: exactly 10-15 items
- Return ONLY the JSON object, nothing else
"""

def register_routes(app):

    @app.route("/upload", methods=["POST"])
    def upload():
        file = request.files["file"]
        path = "data/uploaded.pdf"
        file.save(path)

        pipeline.ingest(path)

        return jsonify({"status": "Index built successfully"})

    @app.route("/ask", methods=["POST"])
    def ask():
        question = request.json["question"]
        result = pipeline.ask(question)
        return jsonify(result)

    @app.route("/ask_general", methods=["POST"])
    def ask_general():
        """Fallback: answer any question with GPT when no RAG doc is uploaded."""
        question = request.json.get("question", "").strip()
        if not question:
            return jsonify({"error": "Question is required"}), 400
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are TutorLM, a helpful and knowledgeable AI tutor. Answer student questions clearly, concisely, and accurately. If you don't know something, say so honestly."},
                    {"role": "user", "content": question},
                ],
                temperature=0.6,
                max_tokens=500,
            )
            return jsonify({"answer": response.choices[0].message.content.strip()})
        except Exception as e:
            print(f"General Q&A error: {e}")
            return jsonify({"error": str(e)}), 500

    @app.route("/generate_notes", methods=["POST"])
    def generate_notes():
        topic = request.json.get("topic", "").strip()
        if not topic:
            return jsonify({"error": "Topic is required"}), 400

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": f"Topic: {topic}"},
                ],
                temperature=0.7,
            )
            raw = response.choices[0].message.content.strip()
            # Clean markdown if present
            raw = re.sub(r"^```(?:json)?\s*", "", raw)
            raw = re.sub(r"\s*```$", "", raw)
            
            data = json.loads(raw)
            return jsonify({
                "topic": topic,
                "mind_map": data.get("mind_map", {}),
                "flashcards": data.get("flashcards", [])
            })
        except Exception as e:
            print(f"Generation error: {e}")
            return jsonify({"error": str(e)}), 500

    @app.route("/generate_pdf", methods=["POST"])
    def generate_pdf():
        topic = request.json.get("topic", "").strip()
        if not topic:
            return jsonify({"error": "Topic is required"}), 400

        try:
            # Generate structured study notes via GPT
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert educator. Generate detailed, structured academic study notes for a given topic. Use clear headings, subheadings, and bullet points. Write in a clean, readable format. Include an introduction, key concepts, examples, and a summary."},
                    {"role": "user", "content": f"Generate comprehensive study notes for: {topic}"},
                ],
                temperature=0.7,
            )
            content = response.choices[0].message.content.strip()

            # Build PDF using fpdf2
            from fpdf import FPDF
            pdf = FPDF()
            pdf.add_page()
            pdf.set_font("Helvetica", "B", 20)
            pdf.cell(0, 12, f"Study Notes: {topic}", ln=True, align="C")
            pdf.ln(4)
            pdf.set_font("Helvetica", "", 11)

            for line in content.split("\n"):
                line = line.strip()
                if not line:
                    pdf.ln(4)
                    continue
                # Detect headings (lines starting with # or ##)
                if line.startswith("## "):
                    pdf.set_font("Helvetica", "B", 13)
                    pdf.multi_cell(0, 8, line[3:])
                    pdf.set_font("Helvetica", "", 11)
                elif line.startswith("# "):
                    pdf.set_font("Helvetica", "B", 15)
                    pdf.multi_cell(0, 9, line[2:])
                    pdf.set_font("Helvetica", "", 11)
                elif line.startswith("**") and line.endswith("**"):
                    pdf.set_font("Helvetica", "B", 11)
                    pdf.multi_cell(0, 7, line.strip("**"))
                    pdf.set_font("Helvetica", "", 11)
                else:
                    pdf.multi_cell(0, 7, line)

            import io
            pdf_bytes = pdf.output()
            from flask import send_file
            return send_file(
                io.BytesIO(bytes(pdf_bytes)),
                mimetype="application/pdf",
                as_attachment=True,
                download_name=f"{topic.replace(' ', '_')}_notes.pdf"
            )

        except Exception as e:
            print(f"PDF generation error: {e}")
            return jsonify({"error": str(e)}), 500

    @app.route("/generate_mcqs", methods=["POST"])
    def generate_mcqs_route():
        """
        Upload a PDF file and return AI-generated MCQs.
        Expects multipart/form-data with 'file' and optional 'num_questions'.
        """
        try:
            num_questions = int(request.form.get("num_questions", 10))
            difficulty = request.form.get("difficulty", "Normal")

            # If a file is provided, extract text from it
            pdf_text = ""
            if "file" in request.files:
                import pdfplumber
                file = request.files["file"]
                tmp_path = "data/exam_upload.pdf"
                file.save(tmp_path)
                with pdfplumber.open(tmp_path) as pdf:
                    for page in pdf.pages:
                        text = page.extract_text()
                        if text:
                            pdf_text += text + "\n"

            if not pdf_text.strip():
                return jsonify({"error": "No text could be extracted from the PDF."}), 400

            # Use GPT to generate MCQs from the extracted text (better quality than regex)
            difficulty_prompt = {
                "Easy": "Generate simple recall-based questions from the text.",
                "Normal": "Generate moderately challenging questions that test understanding.",
                "Hard": "Generate difficult analytical questions that require deep comprehension."
            }.get(difficulty, "Generate moderately challenging questions.")

            prompt = f"""{difficulty_prompt}

Text:
{pdf_text[:6000]}

Generate exactly {num_questions} multiple choice questions. Return ONLY valid JSON array:
[
  {{
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Option A"
  }}
]
Rules:
- Each question must have exactly 4 options
- The answer must be one of the 4 options exactly
- Questions should be based strictly on the provided text
- Return ONLY the JSON array, no markdown, no extra text"""

            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert exam question generator. Return ONLY valid JSON."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.5,
            )
            raw = response.choices[0].message.content.strip()
            raw = re.sub(r"^```(?:json)?\s*", "", raw)
            raw = re.sub(r"\s*```$", "", raw)
            mcqs = json.loads(raw)

            return jsonify({"mcqs": mcqs, "total": len(mcqs)})

        except Exception as e:
            print(f"MCQ generation error: {e}")
            return jsonify({"error": str(e)}), 500
