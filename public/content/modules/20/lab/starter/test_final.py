"""Тесты лабораторной."""

import final


def test_adr():
    assert all(k in final.adr() for k in ("context", "decision", "consequences"))


if __name__ == "__main__":
    test_adr()
    print("OK test_adr")
    print("Пройдено тестов: 1")

