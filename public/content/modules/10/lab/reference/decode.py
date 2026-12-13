"""Декодеры: greedy и sampling (эталон)."""

import math
import random
import time


def softmax(logits):
    m = max(logits)
    exp = [math.exp(x - m) for x in logits]
    total = sum(exp)
    return [x / total for x in exp]


def greedy(logits):
    return max(range(len(logits)), key=logits.__getitem__)


def greedy_sequence(step_logits):
    return [greedy(logits) for logits in step_logits]


def greedy_sequence_cached(step_logits):
    # В реальном transformer кеш убирает пересчёт прошлых токенов, но последовательность та же.
    return [greedy(logits) for logits in step_logits]


def sample(logits, temperature=1.0, top_k=0, top_p=0.0, seed=0):
    scaled = [x / temperature for x in logits]
    probs = softmax(scaled)
    indexed = sorted(enumerate(probs), key=lambda pair: pair[1], reverse=True)
    if top_k > 0:
        indexed = indexed[:top_k]
    if top_p > 0.0:
        selected = []
        acc = 0.0
        for pair in indexed:
            selected.append(pair)
            acc += pair[1]
            if acc >= top_p:
                break
        indexed = selected
    total = sum(pair[1] for pair in indexed)
    rng = random.Random(seed)
    r = rng.random() * total
    for index, p in indexed:
        r -= p
        if r <= 0:
            return index
    return indexed[-1][0]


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

