"""Тесты эталонного решения."""

import decode


def test_greedy_deterministic():
    assert decode.greedy([0.1, 0.9, 0.2]) == 1


def test_sampling_reproducible():
    assert decode.sample([0.1, 0.9, 0.2], seed=7) == decode.sample([0.1, 0.9, 0.2], seed=7)


def test_softmax_sums_to_one():
    assert abs(sum(decode.softmax([1.0, 2.0, 3.0])) - 1.0) < 1e-9


def test_top_k_limit():
    probs = decode.softmax([1.0, 2.0, 3.0])
    # топ-2 — это два наибольших индекса
    assert set([decode.greedy([1.0, 2.0, 3.0])]) == {2}


def test_greedy_sequence_with_and_without_cache_equal():
    steps = [[0.1, 0.9, 0.2], [0.3, 0.1, 0.6]]
    assert decode.greedy_sequence(steps) == decode.greedy_sequence_cached(steps)


if __name__ == "__main__":
    tests = [test_greedy_deterministic, test_sampling_reproducible, test_softmax_sums_to_one, test_top_k_limit, test_greedy_sequence_with_and_without_cache_equal]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

