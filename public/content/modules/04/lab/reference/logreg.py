"""Логистическая регрессия и проверка градиента (эталон)."""

import math


def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)


def predict(w, x):
    return sigmoid(w[0] + w[1] * x[0] + w[2] * x[1])


def loss(w, X, y):
    total = 0.0
    for xi, yi in zip(X, y):
        p = min(max(predict(w, xi), 1e-12), 1 - 1e-12)
        total += -(yi * math.log(p) + (1 - yi) * math.log(1 - p))
    return total / len(y)


def gradient(w, X, y):
    n = len(y)
    g = [0.0, 0.0, 0.0]
    for xi, yi in zip(X, y):
        err = predict(w, xi) - yi
        g[0] += err
        g[1] += err * xi[0]
        g[2] += err * xi[1]
    return [value / n for value in g]


def finite_difference(w, X, y, eps=1e-5):
    g = []
    for index in range(len(w)):
        wp = w[:]
        wm = w[:]
        wp[index] += eps
        wm[index] -= eps
        g.append((loss(wp, X, y) - loss(wm, X, y)) / (2 * eps))
    return g


def train(w, X, y, lr, steps):
    for _ in range(steps):
        g = gradient(w, X, y)
        w = [wi - lr * gi for wi, gi in zip(w, g)]
    return w


def main():
    X = [[0, 0], [0, 1], [1, 0], [1, 1]]
    y = [0, 0, 0, 1]
    w0 = [0.5, -0.2, 0.1]
    analytic = gradient(w0, X, y)
    numeric = finite_difference(w0, X, y)
    ok = all(abs(a - b) <= 1e-5 for a, b in zip(analytic, numeric))
    print("Gradient check OK" if ok else "Gradient check FAIL")
    trained = train(w0, X, y, 0.5, 200)
    print(f"Final loss: {loss(trained, X, y):.3f}")
    diverged = train(w0, X, y, 20, 10)
    diverged_loss = loss(diverged, X, y)
    print(f"High LR diverges: {math.isnan(diverged_loss) or diverged_loss > loss(w0, X, y)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

