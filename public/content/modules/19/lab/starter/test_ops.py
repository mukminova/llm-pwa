"""Тесты лабораторной."""

import ops


def test_allowed():
    assert ops.allowed("reader", "search")
    assert not ops.allowed("reader", "delete")


if __name__ == "__main__":
    test_allowed()
    print("OK test_allowed")
    print("Пройдено тестов: 1")

