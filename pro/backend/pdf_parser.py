from pypdf import PdfReader

def extract_text_from_pdfs(uploaded_files):
    full_text = ""

    for pdf in uploaded_files:
        reader = PdfReader(pdf)
        for page in reader.pages:
            text = page.extract_text()
            if text:
                full_text += text + "\n"

    return full_text