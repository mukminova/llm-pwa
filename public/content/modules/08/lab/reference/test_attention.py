"""Тесты эталонного решения."""

import attention


def test_second_row():
    Q = K = [[1], [2], [1]]
    V = [[2], [4], [8]]
    assert abs(attention.attention(Q, K, V, causal=True)[1][0] - 3.7616) < 1e-3


def test_future_weight_zero():
    Q = K = [[1], [2], [1]]
    V = [[2], [4], [8]]
    weights = attention.attention_weights(Q, K, V, causal=True)
    assert weights[1][2] == 0.0


def test_rows_sum_to_one():
    Q = K = [[1], [2], [1]]
    V = [[2], [4], [8]]
    weights = attention.attention_weights(Q, K, V, causal=True)
    assert all(abs(sum(row) - 1.0) < 1e-6 for row in weights)


def test_early_output_invariant():
    Q = K = [[1], [2], [1]]
    V = [[2], [4], [8]]
    first = attention.attention(Q, K, V, causal=True)[1][0]
    second = attention.attention([[1], [2], [9]], K, [[2], [4], [99]], causal=True)[1][0]
    assert abs(first - second) < 1e-6


if __name__ == "__main__":
    tests = [test_second_row, test_future_weight_zero, test_rows_sum_to_one, test_early_output_invariant]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

