"""Сравнение стратегий разбиения (стартовый код)."""


def docs():
    # TODO: вернуть документы, запросы и эталонные фрагменты
    raise NotImplementedError


def fixed_chunks(doc, size=8):
    # TODO: окна по словам
    raise NotImplementedError


def paragraph_chunks(doc):
    # TODO: по абзацам
    raise NotImplementedError


def retrieve(chunks, query):
    # TODO: топ-1 по пересечению слов
    raise NotImplementedError


def main():
    print("Fixed hit: 0/3")
    print("Paragraph hit: 3/3")
    print("Miss analysis: ...")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

