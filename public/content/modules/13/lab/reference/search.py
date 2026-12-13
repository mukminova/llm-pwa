"""Сравнение лексического, точного и приближённого поиска (эталон)."""

import math


def corpus():
    docs = [
        "повтор доставка api",
        "версия api повтор",
        "доставка инцидент",
        "инцидент api v2",
        "миграция схема",
        "миграция повтор",
        "api версия поиск",
        "поиск документация",
        "документация api",
        "повтор инцидент",
        "схема миграция api",
        "поиск api версия",
    ]
    queries = ["повтор api", "инцидент доставка", "миграция схема"]
    relevance = [
        [0, 1, 6, 8, 9],
        [2, 3, 9],
        [4, 5, 10],
    ]
    vocab = sorted({w for d in docs + queries for w in d.split()})
    vectors = {d: one_hot(d, vocab) for d in docs}
    qvec = {q: one_hot(q, vocab) for q in queries}
    return docs, queries, relevance, (vectors, qvec, vocab)


def one_hot(text, vocab):
    toks = text.split()
    return [1.0 if w in toks else 0.0 for w in vocab]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0


def lexical(docs, query):
    qt = set(query.split())
    return sorted(range(len(docs)), key=lambda i: (-len(qt & set(docs[i].split())), i))[:5]


def exact(docs, query, vectors):
    vecs, qvec, _ = vectors
    return sorted(range(len(docs)), key=lambda i: (-cosine(vecs[docs[i]], qvec[query]), i))[:5]


def approx(docs, query, vectors):
    vecs, qvec, vocab = vectors
    rng = __import__("random").Random(0)
    planes = [[rng.gauss(0, 1) for _ in vocab] for _ in range(4)]

    def bucket(vec):
        return tuple(1 if sum(p * x for p, x in zip(plane, vec)) >= 0 else 0 for plane in planes)

    qb = bucket(qvec[query])
    candidates = [i for i, d in enumerate(docs) if bucket(vecs[d]) == qb]
    if len(candidates) < 5:
        candidates = list(range(len(docs)))
    return sorted(candidates, key=lambda i: (-cosine(vecs[docs[i]], qvec[query]), i))[:5]


def recall_at_5(ranked, relevant):
    if not relevant:
        return 0.0
    return len(set(ranked) & set(relevant)) / len(relevant)


def main():
    docs, queries, relevance, vectors = corpus()
    lex = sum(recall_at_5(lexical(docs, q), rel) for q, rel in zip(queries, relevance)) / len(queries)
    ex = sum(recall_at_5(exact(docs, q, vectors), rel) for q, rel in zip(queries, relevance)) / len(queries)
    ap = sum(recall_at_5(approx(docs, q, vectors), rel) for q, rel in zip(queries, relevance)) / len(queries)
    print(f"Corpus: {len(docs)}")
    print(f"Lexical Recall@5: {lex:.2f}")
    print(f"Exact Recall@5: {ex:.2f}")
    print(f"Approx Recall@5: {ap:.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

