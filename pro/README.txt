OFFLINE PDF MCQ GENERATOR (100% WORKING - NO API)

Steps:
1. Open terminal in project folder
2. Create virtual environment:
   python -m venv venv
3. Activate:
   venv\Scripts\activate
4. Install dependencies:
   pip install -r requirements.txt
5. Download NLTK data:
   python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords')"
6. Run app:
   cd frontend
   python -m streamlit run streamlit_app.py
