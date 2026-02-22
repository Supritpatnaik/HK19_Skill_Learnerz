import pdfplumber
from config import CHUNK_SIZE, CHUNK_OVERLAP


def extract_text_from_pdf(path):
    text = ""

    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            text += page_text + "\n"

    # --- normalize PPT-style text ---
    text = text.replace("\n", " ")
    text = " ".join(text.split())

    # debug: confirm extraction worked
    print("PDF TEXT LENGTH:", len(text))
    print("PDF SAMPLE:", text[:300])

    return text


def chunk_text(text, chunk_size=CHUNK_SIZE, overlap=CHUNK_OVERLAP):
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks


def extract_chunks(path):
    text = extract_text_from_pdf(path)
    return chunk_text(text)
