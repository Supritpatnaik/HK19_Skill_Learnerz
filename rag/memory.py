class Memory:

    def __init__(self):
        self.history = []

    def add(self, question, answer):
        self.history.append({
            "question": question,
            "answer": answer
        })

    def get_recent(self, n=3):
        return self.history[-n:]
