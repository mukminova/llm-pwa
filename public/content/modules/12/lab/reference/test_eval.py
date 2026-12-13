"""Тесты эталонного решения."""

import eval


def test_counts():
    assert len(eval.make_questions()) == 60


def test_split():
    dev, test = eval.split(eval.make_questions())
    assert len(dev) == 30 and len(test) == 30


def test_baseline():
    dev, test = eval.split(eval.make_questions())
    assert abs(eval.baseline_abstain(test) - 10 / 30) < 1e-9


if __name__ == "__main__":
    for test in [test_counts, test_split, test_baseline]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

