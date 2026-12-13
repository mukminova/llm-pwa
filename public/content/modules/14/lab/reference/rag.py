"""Extractive baseline. Compare evidence coverage, without an LLM."""
import json
import re
import os


def load(path):
    with open(path, encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def chunks(doc, size=None):
    text = doc["text"]
    if size is None:
        return re.split(r"(?<=\.)\s+", text)
    words = text.split()
    return [" ".join(words[i:i+size]) for i in range(0, len(words), size)]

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

def terms(text):
    return set(re.findall(r"\w+", text.lower())) - {"что", "в", "какой", "и"}


def answer(docs, query, min_version=1, size=None):
    match = re.search(r"версии (\d+)", query.lower())
    version = int(match[1]) if match else None
    if version is not None and version < min_version:
        return {"status": "outdated"}
    candidates = []
    for doc in docs:
        if doc["version"] < min_version or (version is not None and doc["version"] != version):
            continue
        for i, part in enumerate(chunks(doc, size)):
            score = len(terms(query) & terms(part))
            if score:
                candidates.append((score, doc["id"], i, part))
    if not candidates:
        return {"status": "refused"}
    _, doc_id, index, text = max(candidates)
    return dict(status="answered", citation=doc_id, index=index, text=text)


def main():
    docs = load("docs.jsonl")
    cases = [
        ("что возвращает повторная доставка в версии 2", 2, "api-v2", "прежний результат"),
        ("какой ключ дедупликации", 2, "adr-001", "id и version"),
        ("какой курс доллара", 1, None, None),
        ("что возвращает повторная доставка в версии 1", 2, None, None),
    docs = load_corpus()
    queries = [
        ("какой код ошибки валидации", 2),
        ("какой ключ дедупликации", 2),
        ("какой курс доллара", 1),
        ("какие поля события версия 1", 2),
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
