"""Тесты лабораторной."""

import rag


def test_paragraph_chunks_fewer():
    documents, _, _ = rag.docs()
    assert len(rag.paragraph_chunks(documents[0])) < len(rag.fixed_chunks(documents[0]))


if __name__ == "__main__":
    test_paragraph_chunks_fewer()
    print("OK test_paragraph_chunks_fewer")
    print("Пройдено тестов: 1")

