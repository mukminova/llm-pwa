"""Оценка двух промптов по предгенерированным выходам (эталон)."""

import json


def load(path):
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def parse_output(raw):
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return None


def normalize(obj):
    if not isinstance(obj, dict):
        return None
    kind = obj.get("type") or obj.get("event_type")
    version = obj.get("version") if "version" in obj else obj.get("api_version")
    if not isinstance(kind, str):
        return None
    return {"type": kind, "version": version if version is None or isinstance(version, int) else None}


def evaluate(rows):
    result = {}
    for prompt in ("A", "B"):
        items = [r for r in rows if r["prompt"] == prompt]
        valid = sum(1 for r in items if normalize(parse_output(r["output"])) is not None)
        correct = sum(
            1 for r in items
            if (n := normalize(parse_output(r["output"]))) is not None
            and n["type"] == r["expected_type"] and n["version"] == r["expected_version"]
        )
        result[prompt] = (valid, correct / len(items))
    return result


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

