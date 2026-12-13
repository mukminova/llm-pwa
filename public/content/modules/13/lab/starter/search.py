"""Сравнение лексического, точного и приближённого поиска (стартовый код)."""


def corpus():
    # TODO: 12 документов и 3 запроса с разметкой
    raise NotImplementedError


def lexical(docs, query):
    # TODO: топ-5 по пересечению слов
    raise NotImplementedError


def exact(docs, query, vectors):
    # TODO: топ-5 по косинусу
    raise NotImplementedError


def approx(docs, query, vectors):
    # TODO: топ-5 через LSH
    raise NotImplementedError


def recall_at_5(ranked, relevant):
    # TODO
    raise NotImplementedError


def main():
    docs, queries, relevance, vectors = corpus()
    print(f"Corpus: {len(docs)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

