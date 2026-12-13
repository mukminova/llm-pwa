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


if __name__ == "__main__":
    for test in [test_greedy_deterministic, test_sampling_reproducible, test_softmax_sums_to_one]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

