import os
from dotenv import load_dotenv

# Load .env if present (safe even if not installed)
try:
    load_dotenv()
except:
    pass


OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    raise EnvironmentError(
        "OPENAI_API_KEY is not set. Define it in environment variables or .env file."
    )


LLM_MODEL = "gpt-4o-mini"
EMBED_MODEL = "all-MiniLM-L6-v2"

TOP_K = 3
SIMILARITY_THRESHOLD = 0.25
CHUNK_SIZE = 500
CHUNK_OVERLAP = 100
