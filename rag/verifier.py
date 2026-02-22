from sentence_transformers import SentenceTransformer, util
from config import EMBED_MODEL

embed_model = SentenceTransformer(EMBED_MODEL)

def verify_answer(question, retrieved_chunks):
    """
    Verifies retrieval relevance using question ↔ chunk similarity.
    """

    if not retrieved_chunks:
        return False, 0.0

    q_emb = embed_model.encode(question, convert_to_tensor=True)

    max_similarity = 0.0

    for chunk in retrieved_chunks:
        c_emb = embed_model.encode(chunk, convert_to_tensor=True)
        sim = util.cos_sim(q_emb, c_emb).item()
        max_similarity = max(max_similarity, sim)

    if max_similarity >= 0.30:
        return True, max_similarity

    return False, max_similarity
