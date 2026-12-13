"""Тесты лабораторной."""

import os

import eval11


def test_load():
    path = os.path.join(os.path.dirname(__file__), "..", "outputs.jsonl")
    assert len(eval11.load(path)) == 20


if __name__ == "__main__":
    test_load()
    print("OK test_load")
    print("Пройдено тестов: 1")

