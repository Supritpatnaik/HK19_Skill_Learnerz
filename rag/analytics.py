from collections import defaultdict

class Analytics:

    def __init__(self):
        self.total_questions = 0
        self.word_frequency = defaultdict(int)

    def log(self, question):
        self.total_questions += 1
        for word in question.lower().split():
            self.word_frequency[word] += 1

    def report(self):
        return {
            "total_questions": self.total_questions,
            "top_words": dict(sorted(
                self.word_frequency.items(),
                key=lambda x: x[1],
                reverse=True
            )[:5])
        }
