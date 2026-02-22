import sys
import os

# Add the current directory to path so we can import core and rag
sys.path.append(os.getcwd())

from core.pipeline import RAGPipeline
import traceback

def test_pipeline():
    try:
        pipeline = RAGPipeline()
        pdf_path = "data/uploaded.pdf"
        
        if not os.path.exists(pdf_path):
            print(f"Error: {pdf_path} does not exist.")
            return

        print(f"Ingesting {pdf_path}...")
        pipeline.ingest(pdf_path)
        print("Ingestion successful.")

        question = "What is this document about?"
        print(f"Asking: {question}")
        result = pipeline.ask(question)
        print("Result:", result)

    except Exception as e:
        print("An error occurred:")
        traceback.print_exc()

if __name__ == "__main__":
    test_pipeline()
