"""Классификация запросов по типу (эталон)."""

import json
import math
import sys
from collections import defaultdict


def load(path):
    with open(path, "r", encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def tokenize(text):
    return text.lower().split()


def split(records, test_families):
    train = [r for r in records if r["family"] not in test_families]
    test = [r for r in records if r["family"] in test_families]
    return train, test


def build_idf(records, vocab):
    total = len(records)
    doc_freq = defaultdict(int)
    for record in records:
        for word in set(tokenize(record["text"])):
            doc_freq[word] += 1
    return {word: math.log(total / doc_freq[word]) + 1 for word in vocab}


def vectorize(record, vocab, idf):
    tokens = tokenize(record["text"])
    tf = defaultdict(int)
    for word in tokens:
        tf[word] += 1
    return [tf.get(word, 0) * idf[word] for word in vocab]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def evaluate(train, test, vocab):
    idf = build_idf(train, vocab)
    by_type = defaultdict(list)
    for record in train:
        by_type[record["type"]].append(vectorize(record, vocab, idf))
    centroids = {
        label: [sum(col) / len(col) for col in zip(*vectors)]
        for label, vectors in by_type.items()
    }
    labels = sorted(centroids)
    confusion = {label: {other: 0 for other in labels} for label in labels}
    for record in test:
        vector = vectorize(record, vocab, idf)
        predicted = max(labels, key=lambda label: cosine(vector, centroids[label]))
        confusion[record["type"]][predicted] += 1

    majority = max(by_type, key=lambda label: len(by_type[label]))
    baseline = sum(1 for r in test if r["type"] == majority) / len(test)
    model_acc = sum(confusion[label][label] for label in labels) / len(test)

    f1_scores = []
    for label in labels:
        tp = confusion[label][label]
        fp = sum(confusion[other][label] for other in labels if other != label)
        fn = sum(confusion[label][other] for other in labels if other != label)
        precision = tp / (tp + fp) if tp + fp else 0.0
        recall = tp / (tp + fn) if tp + fn else 0.0
        f1_scores.append(2 * precision * recall / (precision + recall) if precision + recall else 0.0)
    macro_f1 = sum(f1_scores) / len(f1_scores)
    return baseline, model_acc, macro_f1, confusion


def main(argv):
    if len(argv) != 2:
        print("Использование: python -m classify <queries.jsonl>", file=sys.stderr)
        return 2
    records = load(argv[1])
    train, test = split(records, {"ops"})
    vocab = sorted({w for r in train for w in tokenize(r["text"])})
    baseline, model, f1, confusion = evaluate(train, test, vocab)
    print(f"Baseline acc: {baseline:.3f}")
    print(f"Model acc: {model:.3f}")
    print(f"Macro F1: {f1:.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

