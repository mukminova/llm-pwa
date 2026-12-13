"""Extractive baseline. Compare evidence coverage, without an LLM."""
import json
import re


def load(path):
    with open(path, encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def chunks(doc, size=None):
    raise NotImplementedError


def answer(docs, query, min_version=1, size=None):
    raise NotImplementedError


def main():
    docs = load("docs.jsonl")
    cases = [
        ("что возвращает повторная доставка в версии 2", 2, "api-v2", "прежний результат"),
        ("какой ключ дедупликации", 2, "adr-001", "id и version"),
        ("какой курс доллара", 1, None, None),
        ("что возвращает повторная доставка в версии 1", 2, None, None),
    ]
    for name, size in (("Sentence", None), ("Window", 4)):
        hits = 0
        for q, version, target, phrase in cases:
            result = answer(docs, q, version, size)
            print(q, result)
            if target and result.get("citation") == target and phrase in result.get("text", ""):
                hits += 1
        print(f"{name}: {hits}/2")


if __name__ == "__main__":
    main()
