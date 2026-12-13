"""Набор из 60 вопросов и baseline (стартовый код)."""

import json


def load_questions(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def split(questions):
    # TODO: поровну внутри групп на dev/test
    raise NotImplementedError


def baseline_no_search(questions):
    # TODO: всегда abstain; correct для группы no_answer
    raise NotImplementedError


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

