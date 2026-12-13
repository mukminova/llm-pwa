"""Тесты лабораторной. Работают с pytest и как обычный скрипт."""

import math

import logreg


def test_sigmoid_large():
    assert logreg.sigmoid(100) > 0.9999
    assert logreg.sigmoid(-100) < 0.0001


def test_gradient_check():
    X = [[0, 0], [0, 1], [1, 0], [1, 1]]
    y = [0, 0, 0, 1]
    w = [0.5, -0.2, 0.1]
    analytic = logreg.gradient(w, X, y)
    numeric = logreg.finite_difference(w, X, y)
    assert all(abs(a - b) <= 1e-5 for a, b in zip(analytic, numeric))


def test_loss_decreases():
    X = [[0, 0], [0, 1], [1, 0], [1, 1]]
    y = [0, 0, 0, 1]
    start = logreg.loss([0.5, -0.2, 0.1], X, y)
    trained = logreg.train([0.5, -0.2, 0.1], X, y, 0.5, 200)
    assert logreg.loss(trained, X, y) < start


def test_high_lr_diverges():
    X = [[0, 0], [0, 1], [1, 0], [1, 1]]
    y = [0, 0, 0, 1]
    start = logreg.loss([0.5, -0.2, 0.1], X, y)
    trained = logreg.train([0.5, -0.2, 0.1], X, y, 20, 10)
    assert math.isnan(logreg.loss(trained, X, y)) or logreg.loss(trained, X, y) > start


if __name__ == "__main__":
    tests = [value for name, value in sorted(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

