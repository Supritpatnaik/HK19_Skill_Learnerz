import streamlit as st
from backend.pdf_parser import extract_text_from_pdfs
from backend.mcq_generator import generate_mcqs
from backend.evaluator import evaluate_answers

# Page Config
st.set_page_config(
    page_title="PDF MCQ Knowledge Evaluation System",
    layout="wide"
)

st.title("📄 PDF-Based MCQ Knowledge Evaluation System (Offline)")
st.write("Upload your syllabus / notes PDF. MCQs will be generated automatically.")

# Upload PDF
uploaded_files = st.file_uploader(
    "Upload PDF Files",
    type=["pdf"],
    accept_multiple_files=True
)

# Ask number of questions (YOUR REQUIRED FEATURE)
num_questions = st.number_input(
    "Enter number of questions to generate:",
    min_value=1,
    max_value=50,
    value=5,
    step=1
)

# Extract text after upload
if uploaded_files:
    with st.spinner("Extracting text from PDFs..."):
        text = extract_text_from_pdfs(uploaded_files)

    st.success("PDF processed successfully!")

    # Generate MCQs Button
    if st.button("Generate MCQs"):
        with st.spinner("Generating intelligent MCQs from your PDF..."):
            mcqs = generate_mcqs(text, num_questions=int(num_questions))

            if len(mcqs) == 0:
                st.error("Not enough content in PDF to generate questions.")
            else:
                st.session_state.mcqs = mcqs
                st.session_state.user_answers = [""] * len(mcqs)

# Display MCQs
if "mcqs" in st.session_state:
    st.subheader("📝 Answer the Questions")

    for i, mcq in enumerate(st.session_state.mcqs):
        st.markdown(f"### Q{i+1}: {mcq['question']}")

        st.session_state.user_answers[i] = st.radio(
            f"Choose the correct option for Q{i+1}:",
            mcq["options"],
            key=f"q_{i}"
        )

    # Submit Button
    if st.button("Submit Answers"):
        score, results = evaluate_answers(
            st.session_state.mcqs,
            st.session_state.user_answers
        )

        st.success(f"🎯 Your Score: {score}/{len(results)}")

        # Detailed Analysis (Very useful for evaluation panel)
        with st.expander("📊 Detailed Evaluation"):
            for idx, res in enumerate(results, 1):
                st.write(f"**Question {idx}:** {res['question']}")
                st.write(f"Your Answer: {res['your_answer']}")
                st.write(f"Correct Answer: {res['correct_answer']}")

                if res["is_correct"]:
                    st.success("Result: Correct ✅")
                else:
                    st.error("Result: Incorrect ❌")

                st.write("---")