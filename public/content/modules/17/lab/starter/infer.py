"""CPU microbenchmark. Fixed random weights, no network or queue."""
import math
from time import perf_counter
import numpy as np


def kv_memory(batch, tokens=512):
    raise NotImplementedError


def p95(values):
    raise NotImplementedError


def batches(n, size):
    raise NotImplementedError


def benchmark(requests, batch, steps=12):
    if steps < 1:
        raise ValueError("positive steps required")
    rng = np.random.default_rng(42)
    embedding = rng.standard_normal((64, 16))
    prompts = rng.integers(0, 64, (requests, 16))
    wq, wk, wv = rng.standard_normal((3, 16, 16)) / 4

    def decode(ids):
        start = perf_counter()
        for step in range(steps):
            x = embedding[ids]
            scores = ((x[:, -1:, :] @ wq) @ (x @ wk).swapaxes(1, 2)) / 4
            a = np.exp(scores - scores.max(axis=-1, keepdims=True))
            ctx = (a / a.sum(axis=-1, keepdims=True)) @ (x @ wv)
            token = (ctx @ embedding.T).argmax(axis=-1)
            ids = np.concatenate((ids, token), axis=1)
            if step == 0:
                first = perf_counter() - start
        return first, perf_counter() - start

    decode(prompts[:batch])
    # Соберите метрики после прогрева.
    raise NotImplementedError


def main():
    for batch in (1, 8):
        ttft, rate, tail = benchmark(100, batch)
        print(f"Batch {batch}: mean TTFT {ttft:.4f} ms, p95 {tail:.4f} ms")
        print(f"Throughput: {rate:.2f} tokens/s")
        print(f"Memory estimate: {kv_memory(batch):.3f} GB (hypothetical KV)")


if __name__ == "__main__":
    main()
