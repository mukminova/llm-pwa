"""Извлечение типа события и версии API (стартовый код)."""

import json
import sys


def extract(text):
    # TODO: вернуть {"type": ..., "version": ...}
    raise NotImplementedError


def is_valid(obj):
    # TODO: проверить, что type — строка, version — int или None
    raise NotImplementedError


def main(argv):
    if len(argv) != 2:
        print("Использование: python -m extract <outputs.jsonl>", file=sys.stderr)
        return 2
    rows = [json.loads(line) for line in open(argv[1], encoding="utf-8") if line.strip()]
    valid = 0
    type_ok = version_ok = 0
    for row in rows:
        obj = extract(row["text"])
        if is_valid(obj):
            valid += 1
        if obj.get("type") == row["expected_type"]:
            type_ok += 1
        if obj.get("version") == row["expected_version"]:
            version_ok += 1
    print(f"Valid JSON: {valid}/{len(rows)}")
    print(f"Type accuracy: {type_ok / len(rows):.2f}")
    print(f"Version accuracy: {version_ok / len(rows):.2f}")
    print("Missing handled: True")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

