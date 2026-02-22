from rag.retriever import Retriever
from rag.generator import generate_answer
from rag.verifier import verify_answer

from config import SIMILARITY_THRESHOLD


class RAGPipeline:

    def __init__(self):
        self.retriever = Retriever()

    def ingest(self, file_path):
        from rag.ingestion import extract_chunks
        chunks = extract_chunks(file_path)
        self.retriever.build_index(chunks)

    def ask(self, question):
        # 1️⃣ Retrieve
        retrieved_chunks, distances = self.retriever.retrieve(question)

        if not retrieved_chunks:
            return {
                "answer": "Not found in uploaded material.",
                "confidence": float(0.0),
                "sources_used": int(0)
            }

        # Convert FAISS distance → similarity
        best_distance = float(min(distances))
        similarity_score = float(1 / (1 + best_distance))

        # 2️⃣ Threshold check
        if similarity_score < float(SIMILARITY_THRESHOLD):
            return {
                "answer": "Not found in uploaded material.",
                "confidence": float(similarity_score),
                "sources_used": int(0)
            }

        # 3️⃣ Generate answer from retrieved context
        answer = generate_answer(retrieved_chunks, question)

        # 4️⃣ Verify grounding  ✅ FIXED: use question, not answer
        is_valid, verification_score = verify_answer(
            question, retrieved_chunks
        )

        verification_score = float(verification_score)

        if not is_valid:
            return {
                "answer": "Not found in uploaded material.",
                "confidence": float(similarity_score),
                "verification_score": verification_score,
                "sources_used": int(len(retrieved_chunks))
            }

        # 5️⃣ Return grounded answer
        return {
            "answer": answer,
            "confidence": float(similarity_score),
            "verification_score": verification_score,
            "sources_used": int(len(retrieved_chunks))
        }
