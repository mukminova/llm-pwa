"""Тесты лабораторной."""

import infer


def test_simulate():
    ttft, tps, p95 = infer.simulate(100, 8)
    assert ttft > 0 and tps > 0 and p95 >= 0


if __name__ == "__main__":
    test_simulate()
    print("OK test_simulate")
    print("Пройдено тестов: 1")

