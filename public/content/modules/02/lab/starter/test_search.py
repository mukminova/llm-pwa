"""Тесты лабораторной. Работают с pytest и как обычный скрипт."""

import json
import os
import subprocess
import sys

import search


def load_fixture():
    path = os.path.join(os.path.dirname(__file__), "..", "vectors.json")
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def test_top3():
    data = load_fixture()
    assert search.top_k(data["query"], data["vectors"], 3) == ["a", "d", "j"]


def test_zero_vector_excluded():
    assert search.top_k([1, 0], {"z": [0, 0], "a": [1, 0]}, 5) == ["a"]


def test_ties_by_id():
    result = search.top_k([1, 0], {"b": [2, 0], "a": [2, 0]}, 2)
    assert result == ["a", "b"]


def test_k_larger_than_docs():
    result = search.top_k([1, 0], {"a": [1, 0], "b": [0, 1]}, 10)
    assert result == ["a", "b"]


def test_cli_output():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    result = subprocess.run(
        [sys.executable, "-m", "search", os.path.join(root, "vectors.json"), "3"],
        cwd=os.path.dirname(os.path.abspath(__file__)),
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0
    assert "Top 3: a, d, j" in result.stdout


if __name__ == "__main__":
    tests = [value for name, value in sorted(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

