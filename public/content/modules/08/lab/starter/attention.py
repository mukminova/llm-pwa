"""Scaled dot-product attention (стартовый код)."""

import math


def attention_weights(Q, K, V, causal=True):
    # TODO: скоры QK^T/√d, маска, softmax по строкам
    raise NotImplementedError


def attention(Q, K, V, causal=True):
    # TODO: weights @ V
    raise NotImplementedError


def main():
    Q = K = [[1], [2], [1]]
    V = [[2], [4], [8]]
    weights = attention_weights(Q, K, V, causal=True)
    out = attention(Q, K, V, causal=True)
    print(f"Second row: {out[1][0]:.4f}")
    print(f"Future weight zero: {weights[1][2] == 0.0}")
    print(f"Rows sum to one: {all(abs(sum(row) - 1.0) < 1e-6 for row in weights)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

