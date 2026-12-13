"""RAG на корпусе с цитатами и отказом (эталон)."""

import json
import os


def load(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def load_corpus():
    root = os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "corpus")
    docs = []
    for dirpath, _, names in os.walk(root):
        for name in sorted(names):
            if name.endswith(".md") and name != "README.md":
                path = os.path.join(dirpath, name)
                text = open(path, encoding="utf-8").read()
                version = 2 if "v2" in name or "adr" in name or "migration" in name else 1
                docs.append({"id": os.path.splitext(name)[0], "version": version, "text": text})
    return docs


def chunks(doc):
    return [part.strip() for part in doc["text"].split(". ") if part.strip()]


def retrieve(docs, query):
    qt = set(query.lower().split())
    best = None
    best_score = -1
    for doc in docs:
        for chunk in chunks(doc):
            score = len(qt & set(chunk.lower().split()))
            if score > best_score:
                best_score = score
                best = (doc, chunk)
    return best, best_score


def answer(docs, query, min_version=1):
    (doc, chunk), score = retrieve(docs, query)
    if score == 0:
        return {"status": "refused", "text": "Недостаточно данных. Уточните вопрос."}
    if doc["version"] < min_version:
        return {"status": "outdated", "text": "Найден фрагмент устаревшей версии.", "citation": doc["id"]}
    return {"status": "answered", "text": chunk, "citation": doc["id"]}


def main():
    docs = load_corpus()
    queries = [
        ("какой код ошибки валидации", 2),
        ("какой ключ дедупликации", 2),
        ("какой курс доллара", 1),
        ("какие поля события версия 1", 2),
    ]
    results = [answer(docs, q, v) for q, v in queries]
    print(f"Answered: {sum(1 for r in results if r['status'] == 'answered')}")
    print(f"Refused: {sum(1 for r in results if r['status'] == 'refused')}")
    print(f"Outdated: {sum(1 for r in results if r['status'] == 'outdated')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

