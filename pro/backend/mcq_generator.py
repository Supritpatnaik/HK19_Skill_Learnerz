import random
import re

def generate_mcqs(text, num_questions=5):
    sentences = split_into_sentences(text)

    if len(sentences) == 0:
        return []

    # Limit safely
    num_questions = min(num_questions, len(sentences))

    # Extract keyword pool from entire PDF (VERY IMPORTANT)
    keyword_pool = extract_keywords(text)

    selected = random.sample(sentences, num_questions)
    mcqs = []

    for i, sentence in enumerate(selected, 1):
        question, answer = create_fill_in_blank(sentence)
        options = generate_contextual_options(answer, keyword_pool)

        mcqs.append({
            "question": question,
            "options": options,
            "answer": answer
        })

    return mcqs


# ---------------- SENTENCE SPLIT ----------------
def split_into_sentences(text):
    sentences = re.split(r'[.!?]', text)
    clean_sentences = [
        s.strip() for s in sentences
        if len(s.split()) > 6 and not s.strip().isdigit()
    ]
    return clean_sentences


# ---------------- KEYWORD EXTRACTION ----------------
def extract_keywords(text):
    # Remove special characters
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)

    words = text.split()

    # Filter useful words only
    keywords = [
        w for w in words
        if len(w) > 4 and w.lower() not in stopwords()
    ]

    # Unique + limit for performance
    return list(set(keywords))[:500]


def stopwords():
    return {
        "the", "is", "are", "was", "were", "this", "that",
        "from", "with", "have", "has", "had", "been",
        "will", "shall", "their", "there", "which",
        "about", "into", "these", "those", "because",
        "where", "when", "what", "while", "whose"
    }


# ---------------- QUESTION CREATION ----------------
def create_fill_in_blank(sentence):
    words = sentence.split()

    if len(words) < 6:
        return sentence, ""

    # Choose a meaningful word (not first/last)
    important_indices = list(range(2, len(words) - 2))
    blank_index = random.choice(important_indices)

    answer = words[blank_index]
    words[blank_index] = "_____"

    question = "Fill in the blank:\n" + " ".join(words)
    return question, answer


# ---------------- SMART OPTIONS GENERATOR ----------------
def generate_contextual_options(correct_answer, keyword_pool):
    options = set()
    options.add(correct_answer)

    # Prefer similar-length words from PDF content
    similar_words = [
        word for word in keyword_pool
        if word.lower() != correct_answer.lower()
        and abs(len(word) - len(correct_answer)) <= 3
    ]

    random.shuffle(similar_words)

    for word in similar_words:
        if len(options) < 4:
            options.add(word)
        else:
            break

    # Fallback if not enough contextual words
    fallback = ["Concept", "Theory", "Process", "Function", "Structure"]

    for word in fallback:
        if len(options) < 4:
            options.add(word)

    options = list(options)
    random.shuffle(options)
    return options