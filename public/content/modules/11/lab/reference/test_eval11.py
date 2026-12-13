"""Тесты эталонного решения."""

import os

import eval11


def path():
    return os.path.join(os.path.dirname(__file__), "..", "outputs.jsonl")


def test_load():
    assert len(eval11.load(path())) == 20


def test_parse_invalid():
    assert eval11.parse_output("not json") is None


def test_normalize_missing():
    assert eval11.normalize({"event_type": "incident"}) == {"type": "incident", "version": None}


def test_evaluate():
    rows = eval11.load(path())
    result = eval11.evaluate(rows)
    assert result["A"][0] == 9 and result["B"][0] == 10


if __name__ == "__main__":
    for test in [test_load, test_parse_invalid, test_normalize_missing, test_evaluate]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 4")

