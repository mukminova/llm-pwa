"""Тесты эталонного решения."""

import os

import rag


def path():
    return os.path.join(os.path.dirname(__file__), "..", "docs.jsonl")


def test_answer_with_citation():
    docs = rag.load(path())
    result = rag.answer(docs, "что возвращает повторная доставка в версии 2", 2)
    assert result["status"] == "answered" and result["citation"] == "api-v2"


def test_refusal():
    docs = rag.load(path())
    result = rag.answer(docs, "какой курс доллара", 1)
    assert result["status"] == "refused"


def test_outdated():
    docs = rag.load(path())
    result = rag.answer(docs, "что возвращает повторная доставка в версии 1", 2)
    assert result["status"] == "outdated"


def test_evidence():
    docs = rag.load(path())
    q = "какой ключ дедупликации"
    assert "id и version" in rag.answer(docs, q, 2)["text"]
    assert "id и version" not in rag.answer(docs, q, 2, 4)["text"]
    assert rag.answer([], q)["status"] == "refused"


if __name__ == "__main__":
    for test in [test_answer_with_citation, test_refusal, test_outdated, test_evidence]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 4")

