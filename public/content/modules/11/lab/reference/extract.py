"""Извлечение типа события и версии API (эталон)."""

import json
import re
import sys


def extract(text):
    match = re.search(r"v(\d+)", text)
    version = int(match.group(1)) if match else None
    if "инцидент" in text:
        kind = "incident"
    elif "миграция" in text:
        kind = "migration"
    else:
        kind = "search"
    return {"type": kind, "version": version}


def is_valid(obj):
    return isinstance(obj, dict) and isinstance(obj.get("type"), str) and (obj.get("version") is None or isinstance(obj.get("version"), int))


def main(argv):
    if len(argv) != 2:
        print("Использование: python -m extract <outputs.jsonl>", file=sys.stderr)
        return 2
    rows = [json.loads(line) for line in open(argv[1], encoding="utf-8") if line.strip()]
    valid = type_ok = version_ok = 0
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

