def evaluate_answers(mcqs, user_answers):
    score = 0
    results = []

    for i, mcq in enumerate(mcqs):
        correct = mcq["answer"]
        user = user_answers[i]

        is_correct = (user == correct)
        if is_correct:
            score += 1

        results.append({
            "question": mcq["question"],
            "correct_answer": correct,
            "your_answer": user,
            "is_correct": is_correct
        })

    return score, results