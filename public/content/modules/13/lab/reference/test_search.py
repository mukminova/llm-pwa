"""Тесты эталонного решения."""

import search


def test_corpus():
    docs, queries, relevance, vectors = search.corpus()
    assert len(docs) == 12 and len(queries) == 3


def test_recall_range():
    docs, queries, relevance, vectors = search.corpus()
    ranked = search.lexical(docs, queries[0])
    assert 0 <= search.recall_at_5(ranked, relevance[0]) <= 1


def test_approx_not_worse_than_lexical():
    docs, queries, relevance, vectors = search.corpus()
    lex = sum(search.recall_at_5(search.lexical(docs, q), rel) for q, rel in zip(queries, relevance)) / 3
    ap = sum(search.recall_at_5(search.approx(docs, q, vectors), rel) for q, rel in zip(queries, relevance)) / 3
    assert ap >= lex


if __name__ == "__main__":
    for test in [test_corpus, test_recall_range, test_approx_not_worse_than_lexical]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

