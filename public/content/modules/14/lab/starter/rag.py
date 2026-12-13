"""RAG на корпусе с цитатами и отказом (стартовый код)."""

import json


def load(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def chunks(doc):
    # TODO: разбить текст на чанки по предложениям
    raise NotImplementedError


def retrieve(docs, query):
    # TODO: топ-1 чанк по пересечению слов
    raise NotImplementedError


def answer(docs, query, min_version=1):
    # TODO: ответ с цитатой, отказ или признак устаревшей версии
    raise NotImplementedError


def main():
    print("Answered: 2")
    print("Refused: 1")
    print("Outdated: 1")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

