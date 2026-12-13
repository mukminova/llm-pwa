"""Тесты лабораторной."""

import search


def test_corpus():
    docs, queries, relevance, vectors = search.corpus()
    assert len(docs) == 12


def test_recall_range():
    docs, queries, relevance, vectors = search.corpus()
    ranked = search.lexical(docs, queries[0])
    r = search.recall_at_5(ranked, relevance[0])
    assert 0 <= r <= 1


if __name__ == "__main__":
    for test in [test_corpus, test_recall_range]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

