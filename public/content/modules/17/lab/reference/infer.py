"""Сравнение батчей (эталон)."""

import random
import time


def simulate(requests, batch):
    ttft = 0.05 + 0.01 * batch
    tokens_per_s = 40 + 10 * min(batch, 8)
    latencies = []
    rng = random.Random(0)
    for _ in range(requests // batch):
        started = time.perf_counter()
        time.sleep(0.0001)
        latencies.append((time.perf_counter() - started) * 1000 + rng.uniform(0, ttft))
    latencies.sort()
    p95 = latencies[min(len(latencies) - 1, int(0.95 * len(latencies)))]
    return ttft, tokens_per_s, p95


def kv_memory(batch, tokens=512):
    # 2 × 32 слоя × 32 головы × 128 dim × tokens × 2 байта × batch
    return 2 * 32 * 32 * 128 * tokens * 2 * batch / 1e9


def main():
    ttft1, tps1, p951 = simulate(100, 1)
    ttft8, tps8, p958 = simulate(100, 8)
    print(f"Batch 1: TTFT {ttft1:.2f} s, tokens/s {tps1:.0f}, p95 {p951:.2f} ms")
    print(f"Batch 8: TTFT {ttft8:.2f} s, tokens/s {tps8:.0f}, p95 {p958:.2f} ms")
    print(f"Throughput: {tps8:.0f} tokens/s")
    print(f"Memory estimate: {kv_memory(8):.2f} GB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

