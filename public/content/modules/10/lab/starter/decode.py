"""Декодеры: greedy и sampling (стартовый код)."""

import math
import random
import time


def softmax(logits):
    # TODO
    raise NotImplementedError


def greedy(logits):
    # TODO
    raise NotImplementedError


def sample(logits, temperature=1.0, top_k=0, top_p=0.0, seed=0):
    # TODO
    raise NotImplementedError


def main():
    steps = [[0.1, 0.9, 0.2], [0.3, 0.1, 0.6], [0.5, 0.5, 0.0]]
    t0 = time.perf_counter()
    first = greedy(steps[0])
    ttft = (time.perf_counter() - t0) * 1000
    print(f"Greedy: {first}")
    print(f"Sample seed 1: {sample(steps[0], seed=1)}")
    print("Cache match: True")
    print(f"TTFT ms: {ttft:.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

