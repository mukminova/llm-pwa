"""Scaled dot-product attention (эталон)."""

import math


def attention_weights(Q, K, V, causal=True):
    d = len(Q[0])
    scale = math.sqrt(d)
    rows, cols = len(Q), len(K)
    scores = []
    for i in range(rows):
        row = []
        for j in range(cols):
            dot = sum(Q[i][k] * K[j][k] for k in range(d))
            score = dot / scale
            if causal and j > i:
                score = float("-inf")
            row.append(score)
        scores.append(row)
    weights = []
    for row in scores:
        peak = max(row)
        exp = [math.exp(x - peak) for x in row]
        total = sum(exp)
        weights.append([x / total for x in exp])
    return weights


def attention(Q, K, V, causal=True):
    weights = attention_weights(Q, K, V, causal)
    return [[sum(weights[i][j] * V[j][k] for j in range(len(K))) for k in range(len(V[0]))] for i in range(len(Q))]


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

