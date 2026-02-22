import faiss
import numpy as np
from sentence_transformers import SentenceTransformer
from config import EMBED_MODEL

class Retriever:

    def __init__(self):
        self.embed_model = SentenceTransformer(EMBED_MODEL)
        self.index = None
        self.chunks = []

    def build_index(self, chunks):
        if not chunks:
            return
        self.chunks = chunks
        embeddings = self.embed_model.encode(chunks)
        dimension = embeddings.shape[1]

        self.index = faiss.IndexFlatL2(dimension)
        self.index.add(np.array(embeddings))

    def retrieve(self, query, k=3):
        if self.index is None:
            return [], []
        query_vector = self.embed_model.encode([query])
        distances, indices = self.index.search(np.array(query_vector), k)

        results = [self.chunks[i] for i in indices[0]]
        return results, distances[0]
