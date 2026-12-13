"""Тесты лабораторной."""

import os

import rag


def test_load():
    path = os.path.join(os.path.dirname(__file__), "..", "docs.jsonl")
    assert len(rag.load(path)) == 5


if __name__ == "__main__":
    test_load()
    print("OK test_load")
    print("Пройдено тестов: 1")

