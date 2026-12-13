"""Логистическая регрессия и проверка градиента (стартовый код)."""

import math
import sys


def sigmoid(z):
    # TODO: устойчивая сигмоида
    raise NotImplementedError


def predict(w, x):
    # TODO: sigmoid(w0 + w1*x0 + w2*x1)
    raise NotImplementedError


def loss(w, X, y):
    # TODO: средняя бинарная cross-entropy
    raise NotImplementedError


def gradient(w, X, y):
    # TODO: аналитический градиент
    raise NotImplementedError


def finite_difference(w, X, y, eps=1e-5):
    # TODO: центральная конечная разность по каждому весу
    raise NotImplementedError


def train(w, X, y, lr, steps):
    for _ in range(steps):
        g = gradient(w, X, y)
        w = [wi - lr * gi for wi, gi in zip(w, g)]
    return w


def main():
    X = [[0, 0], [0, 1], [1, 0], [1, 1]]
    y = [0, 0, 0, 1]
    w0 = [0.5, -0.2, 0.1]
    # TODO: проверка градиента, обучение, расходимость
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

