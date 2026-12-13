"""Тесты лабораторной."""

import delivery


def test_no_duplicates():
    seen = set()
    assert delivery.process({"key": "a"}, seen) is not None
    assert delivery.process({"key": "a"}, seen) is None


if __name__ == "__main__":
    test_no_duplicates()
    print("OK test_no_duplicates")
    print("Пройдено тестов: 1")

