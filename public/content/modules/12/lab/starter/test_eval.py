"""Тесты лабораторной."""

import eval


def test_counts():
    questions = eval.make_questions()
    assert len(questions) == 60


def test_split():
    dev, test = eval.split(eval.make_questions())
    assert len(dev) == 30 and len(test) == 30


if __name__ == "__main__":
    for test in [test_counts, test_split]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

