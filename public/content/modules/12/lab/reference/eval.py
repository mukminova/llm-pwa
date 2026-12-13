"""Набор из 60 вопросов и baseline (эталон)."""

import json


def load_questions(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def split(questions):
    groups = {}
    for question in questions:
        groups.setdefault(question["group"], []).append(question)
    dev, test = [], []
    for group in groups.values():
        dev.extend(group[::2])
        test.extend(group[1::2])
    return dev, test


def baseline_no_search(questions):
    return sum(1 for question in questions if question["group"] == "no_answer")


def main():
    questions = load_questions("questions.jsonl")
    dev, test = split(questions)
    correct = baseline_no_search(test)
    print(f"Questions: {len(questions)}")
    print(f"Dev: {len(dev)}")
    print(f"Test: {len(test)}")
    print(f"Baseline (no search): {correct}/{len(test)}")
    print("Protocol: eval-v1")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

