"""Классификация запросов по типу (стартовый код)."""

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
    # TODO: разделить по семействам
    raise NotImplementedError


def build_idf(records, vocab):
    # TODO: df и idf по train
    raise NotImplementedError


def vectorize(record, vocab, idf):
    # TODO: tf * idf
    raise NotImplementedError


def cosine(a, b):
    # TODO: косинусная близость
    raise NotImplementedError


def evaluate(train, test, vocab):
    # TODO: центроиды, предсказания, baseline accuracy, macro F1, confusion matrix
    raise NotImplementedError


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

