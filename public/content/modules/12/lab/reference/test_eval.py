"""Тесты эталонного решения."""

import os

import eval


def test_counts():
    path = os.path.join(os.path.dirname(__file__), "..", "questions.jsonl")
    assert len(eval.load_questions(path)) == 60


def test_split_balanced():
    path = os.path.join(os.path.dirname(__file__), "..", "questions.jsonl")
    dev, test = eval.split(eval.load_questions(path))
    assert len(dev) == 30 and len(test) == 30
    assert sum(1 for q in test if q["group"] == "no_answer") == 10


def test_baseline():
    path = os.path.join(os.path.dirname(__file__), "..", "questions.jsonl")
    _, test = eval.split(eval.load_questions(path))
    assert eval.baseline_no_search(test) == 10


if __name__ == "__main__":
    for test in [test_counts, test_split_balanced, test_baseline]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

