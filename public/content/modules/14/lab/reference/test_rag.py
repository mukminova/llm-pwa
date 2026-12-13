"""Тесты эталонного решения."""

import rag


def test_paragraph_chunks_fewer():
    documents, _, _ = rag.docs()
    assert len(rag.paragraph_chunks(documents[0])) < len(rag.fixed_chunks(documents[0]))


def test_paragraph_finds_all():
    documents, queries, gold = rag.docs()
    hits = sum(1 for doc, query, g in zip(documents, queries, gold) if g in rag.retrieve(rag.paragraph_chunks(doc), query))
    assert hits == 3


if __name__ == "__main__":
    for test in [test_paragraph_chunks_fewer, test_paragraph_finds_all]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

