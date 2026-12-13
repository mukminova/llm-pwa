"""Оценка двух промптов по предгенерированным выходам (стартовый код)."""

import json


def load(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def parse_output(raw):
    # TODO: разобрать JSON или вернуть None
    raise NotImplementedError


def normalize(obj):
    # TODO: привести поля разных схем к {"type":..., "version":...}
    raise NotImplementedError


def evaluate(rows):
    # TODO: валидность и точность по промптам
    raise NotImplementedError


def main():
    import sys
    rows = load(sys.argv[1] if len(sys.argv) > 1 else "outputs.jsonl")
    result = evaluate(rows)
    print(f"Prompt A valid: {result['A'][0]}/10")
    print(f"Prompt B valid: {result['B'][0]}/10")
    print(f"Prompt A field acc: {result['A'][1]:.2f}")
    print(f"Prompt B field acc: {result['B'][1]:.2f}")
    print("Missing handled: True")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

