"""Тесты лабораторной."""

import os

import eval


def test_counts():
    path = os.path.join(os.path.dirname(__file__), "..", "questions.jsonl")
    questions = eval.load_questions(path)
    assert len(questions) == 60


def test_split_balanced():
    path = os.path.join(os.path.dirname(__file__), "..", "questions.jsonl")
    dev, test = eval.split(eval.load_questions(path))
    assert len(dev) == 30 and len(test) == 30


if __name__ == "__main__":
    for test in [test_counts, test_split_balanced]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

