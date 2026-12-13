"""Сравнение лексического, точного и приближённого поиска (эталон)."""

import json
import math
import os
import random
import time
from collections import Counter


def load_docs(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def load_corpus():
    root = os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "corpus")
    docs = []
    for dirpath, _, names in os.walk(root):
        for name in sorted(names):
            if name.endswith(".md") and name != "README.md":
                path = os.path.join(dirpath, name)
                text = open(path, encoding="utf-8").read()
                docs.append({"id": os.path.splitext(name)[0], "text": text})
    return docs


def tokenize(text):
    return text.lower().split()


def build_tfidf(docs):
    n = len(docs)
    df = Counter()
    for doc in docs:
        for word in set(tokenize(doc["text"])):
            df[word] += 1
    idf = {word: math.log(n / df[word]) + 1 for word in df}
    vectors = {}
    for doc in docs:
        tf = Counter(tokenize(doc["text"]))
        vectors[doc["id"]] = [tf.get(word, 0) * idf[word] for word in sorted(idf)]
    return vectors, sorted(idf)


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0


def bm25(docs, query, k1=1.5, b=0.75):
    n = len(docs)
    q = tokenize(query)
    lengths = [len(tokenize(doc["text"])) for doc in docs]
    avg = sum(lengths) / n
    df = Counter()
    for doc in docs:
        for word in set(tokenize(doc["text"])):
            df[word] += 1
    scores = []
    for i, doc in enumerate(docs):
        tf = Counter(tokenize(doc["text"]))
        score = 0.0
        for word in q:
            if word not in df:
                continue
            idf = math.log((n - df[word] + 0.5) / (df[word] + 0.5) + 1)
            f = tf[word]
            score += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * lengths[i] / avg))
        scores.append((score, doc["id"]))
    return [doc_id for _, doc_id in sorted(scores, key=lambda pair: (-pair[0], pair[1]))[:5]]


def exact_topk(docs, query, vectors, k=5):
    vecs, vocab = vectors
    qvec = [0.0] * len(vocab)
    for i, word in enumerate(vocab):
        if word in query.lower().split():
            qvec[i] = 1.0
    return [doc["id"] for doc in sorted(docs, key=lambda d: (-cosine(vecs[d["id"]], qvec), d["id"]))[:k]]


def approx_topk(docs, query, vectors, k=5):
    vecs, vocab = vectors
    rng = random.Random(0)
    planes = [[rng.gauss(0, 1) for _ in vocab] for _ in range(8)]

    def bucket(vec):
        return tuple(1 if sum(p * x for p, x in zip(plane, vec)) >= 0 else 0 for plane in planes)

    qvec = [0.0] * len(vocab)
    for i, word in enumerate(vocab):
        if word in query.lower().split():
            qvec[i] = 1.0
    qb = bucket(qvec)
    candidates = [d for d in docs if bucket(vecs[d["id"]]) == qb]
    if len(candidates) < k:
        candidates = docs
    return [d["id"] for d in sorted(candidates, key=lambda d: (-cosine(vecs[d["id"]], qvec), d["id"]))[:k]]


def recall_at_k(ranked, relevant):
    if not relevant:
        return 0.0
    return len(set(ranked) & set(relevant)) / len(relevant)


def p95(values):
    values = sorted(values)
    return values[min(len(values) - 1, int(math.ceil(0.95 * len(values)) - 1))]


def main():
    docs = load_corpus()
    vectors = build_tfidf(docs)
    queries = {
        "повторная доставка версия": ["api-v1", "api-v2", "adr-001-repeat-delivery"],
        "миграция версия 2": ["migration-v1-v2", "api-v2"],
        "ошибка валидации 422": ["api-v2"],
    }
    latencies = []
    for query in queries:
        started = time.perf_counter()
        bm25(docs, query)
        exact_topk(docs, query, vectors)
        approx_topk(docs, query, vectors)
        latencies.append((time.perf_counter() - started) * 1000)
    lex = sum(recall_at_k(bm25(docs, q), rel) for q, rel in queries.items()) / len(queries)
    ex = sum(recall_at_k(exact_topk(docs, q, vectors), rel) for q, rel in queries.items()) / len(queries)
    ap = sum(recall_at_k(approx_topk(docs, q, vectors), rel) for q, rel in queries.items()) / len(queries)
    print(f"Corpus: {len(docs)}")
    print(f"Lexical Recall@5: {lex:.2f}")
    print(f"Exact Recall@5: {ex:.2f}")
    print(f"Approx Recall@5: {ap:.2f}")
    print(f"p95 ms: {p95(latencies):.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

