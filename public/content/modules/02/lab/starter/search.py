"""Поиск top-k документов по косинусной близости (стартовый код)."""

import json
import math
import sys


def dot(u, v):
    """Скалярное произведение."""
    # TODO: сумма a*b по координатам
    raise NotImplementedError


def norm(v):
    """L2-норма вектора."""
    # TODO: корень из суммы квадратов
    raise NotImplementedError


def cosine(u, v):
    """Косинусная близость; для нулевого вектора вернуть None."""
    # TODO: обработать нулевую норму
    raise NotImplementedError


def top_k(query, vectors, k):
    """Возвращает список id (не более k) по убыванию близости, при равенстве — по id."""
    # TODO: собрать (score, id), отсортировать по (-score, id)
    raise NotImplementedError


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

