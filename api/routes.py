from flask import request, jsonify
from core.pipeline import RAGPipeline

pipeline = RAGPipeline()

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
