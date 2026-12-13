"""Тесты эталонного решения."""

import infer


def test_simulate():
    ttft, tps, p95 = infer.simulate(100, 8)
    assert ttft > 0 and tps > 0 and p95 >= 0


def test_memory_grows_with_batch():
    assert infer.kv_memory(8) > infer.kv_memory(1)


if __name__ == "__main__":
    for test in [test_simulate, test_memory_grows_with_batch]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

