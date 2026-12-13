"""Тесты лабораторной."""

import os

import search


def test_corpus():
    path = os.path.join(os.path.dirname(__file__), "..", "docs.jsonl")
    docs = search.load_docs(path)
    assert len(docs) == 8


if __name__ == "__main__":
    test_corpus()
    print("OK test_corpus")
    print("Пройдено тестов: 1")

