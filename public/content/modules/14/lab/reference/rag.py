"""Extractive baseline: сравнение покрытия доказательств без LLM."""

import json
import os
import re


def load(path):
    with open(path, encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def load_corpus():
    root = os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "corpus")
    docs = []
    for dirpath, _, names in os.walk(root):
        for name in sorted(names):
            if name.endswith(".md") and name != "README.md":
                path = os.path.join(dirpath, name)
                text = open(path, encoding="utf-8").read()
                version = 2 if ("v2" in name or "adr" in name or "migration" in name) else 1
                docs.append({"id": os.path.splitext(name)[0], "version": version, "text": text})
    return docs


def chunks(doc, size=None):
    text = doc["text"]
    if size is None:
        return [part.strip() for part in re.split(r"(?<=\.)\s+", text) if part.strip()]
    words = text.split()
    return [" ".join(words[i:i + size]) for i in range(0, len(words), size)]


def terms(text):
    return set(re.findall(r"\w+", text.lower())) - {"что", "в", "какой", "и"}


def answer(docs, query, min_version=1, size=None):
    match = re.search(r"верси[яи]\s+(\d+)", query.lower())
    version = int(match.group(1)) if match else None
    if version is not None and version < min_version:
        return {"status": "outdated"}
    candidates = []
    for doc in docs:
        if doc["version"] < min_version or (version is not None and doc["version"] != version):
            continue
        for index, part in enumerate(chunks(doc, size)):
            score = len(terms(query) & terms(part))
            if score:
                candidates.append((score, doc["id"], index, part))
    if not candidates:
        return {"status": "refused"}
    _, doc_id, index, text = max(candidates)
    return {"status": "answered", "citation": doc_id, "index": index, "text": text}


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

