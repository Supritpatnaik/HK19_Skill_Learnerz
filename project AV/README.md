# LearnForge AI — Learning Engine

An AI-powered learning platform that transforms any topic into a **structured mind map** and **interactive flashcards** using GPT-4o.

## Quick Start

### 1. Backend
```bash
cd backend

# Add your OpenAI key to .env
# OPENAI_API_KEY=sk-...

pip install -r requirements.txt
uvicorn main:app --reload
```
Backend runs at `http://localhost:8000`

### 2. Frontend
```bash
cd frontend
npm install   # if not already done
npm run dev
```
Frontend runs at `http://localhost:5173`

---

## Project Structure
```
project AV/
├── backend/
│   ├── main.py           # FastAPI app + OpenAI integration
│   ├── requirements.txt
│   └── .env              # ← Add your OPENAI_API_KEY here
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── index.css
    │   └── components/
    │       ├── MindMap.jsx
    │       ├── Flashcards.jsx
    │       └── Loading.jsx
    └── index.html
```

## Features
- 🗺 **Mind Map** — hierarchical, color-coded, copy-to-clipboard
- 🃏 **Flashcards** — 3D flip animations, reveal-all, keyboard accessible
- ⚡ **Instant generation** — GPT-4o powered, ~5 second response
- 🌑 **Premium dark UI** — glassmorphism with purple/cyan gradients
