import infer
import math


def test_measure():
    assert infer.p95(list(range(20, 0, -1))) == 19
    assert [i for s in infer.batches(100, 8) for i in range(s.start, s.stop)] == list(range(100))
    assert math.isclose(infer.kv_memory(1, 2048), 1.073741824)
    assert infer.kv_memory(8) == 8 * infer.kv_memory(1)
    assert all(v > 0 for v in infer.benchmark(9, 8))


if __name__ == "__main__":
    test_measure()
    print("OK")
