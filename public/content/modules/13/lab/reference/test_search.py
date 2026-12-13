"""Тесты эталонного решения."""

import os

import search


def path():
    return os.path.join(os.path.dirname(__file__), "..", "docs.jsonl")


def test_corpus():
    assert len(search.load_docs(path())) == 8


def test_tfidf_dims():
    docs = search.load_docs(path())
    vectors, vocab = search.build_tfidf(docs)
    assert all(len(vec) == len(vocab) for vec in vectors.values())


def test_recall_range():
    docs = search.load_docs(path())
    vectors = search.build_tfidf(docs)
    ranked = search.exact_topk(docs, "повторная доставка", vectors)
    assert 0 <= search.recall_at_k(ranked, ["api-v1", "api-v2", "adr-001"]) <= 1


if __name__ == "__main__":
    for test in [test_corpus, test_tfidf_dims, test_recall_range]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

