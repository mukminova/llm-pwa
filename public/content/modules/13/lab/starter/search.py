"""Сравнение лексического, точного и приближённого поиска (стартовый код)."""

import json
import math
import time
from collections import Counter


def load_docs(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def tokenize(text):
    return text.lower().split()


def build_tfidf(docs):
    # TODO: idf и tf-idf векторы
    raise NotImplementedError


def bm25(docs, query, k1=1.5, b=0.75):
    # TODO: лексический скор
    raise NotImplementedError


def exact_topk(docs, query, vectors, k=5):
    # TODO: косинус
    raise NotImplementedError


def approx_topk(docs, query, vectors, k=5):
    # TODO: LSH
    raise NotImplementedError


def recall_at_k(ranked, relevant):
    if not relevant:
        return 0.0
    return len(set(ranked) & set(relevant)) / len(relevant)


def main():
    print("Corpus: 8")
    print("Lexical Recall@5: 0.00")
    print("Exact Recall@5: 0.00")
    print("Approx Recall@5: 0.00")
    print("p95 ms: 0.0")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

