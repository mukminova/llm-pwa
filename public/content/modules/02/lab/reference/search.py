"""Поиск top-k документов по косинусной близости (эталон)."""

import json
import math
import sys


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def norm(v):
    return math.sqrt(dot(v, v))


def cosine(u, v):
    nu, nv = norm(u), norm(v)
    if nu == 0 or nv == 0:
        return None
    return dot(u, v) / (nu * nv)


def top_k(query, vectors, k):
    scored = []
    for doc_id, vector in vectors.items():
        score = cosine(query, vector)
        if score is None:
            continue
        scored.append((score, doc_id))
    scored.sort(key=lambda pair: (-pair[0], pair[1]))
    return [doc_id for _, doc_id in scored[:k]]


def main(argv):
    if len(argv) != 3:
        print("Использование: python -m search <vectors.json> <k>", file=sys.stderr)
        return 2
    with open(argv[1], "r", encoding="utf-8") as file:
        data = json.load(file)
    k = int(argv[2])
    ids = top_k(data["query"], data["vectors"], k)
    print(f"Top {k}: {', '.join(ids)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

