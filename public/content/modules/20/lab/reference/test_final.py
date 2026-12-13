"""Тесты эталонного решения."""

import final


def test_adr():
    assert all(k in final.adr() for k in ("context", "decision", "consequences"))


def test_rubric():
    assert len(final.rubric()) >= 5


def test_evaluate_refusals():
    questions = [{"fragment": None}] * 10
    _, refused = final.evaluate(questions, "rag")
    assert refused == 10


if __name__ == "__main__":
    for test in [test_adr, test_rubric, test_evaluate_refusals]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

