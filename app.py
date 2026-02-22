print("🔥 Flask app script started")
from flask import Flask
from flask_cors import CORS
from api.routes import register_routes

def create_app():
    app = Flask(__name__)
    CORS(app) # Enable CORS for all routes
    register_routes(app)
    return app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
