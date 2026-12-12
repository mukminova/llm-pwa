"""Потоковый импортёр JSONL для корпуса документации (эталонное решение)."""

import json
import sys


def clean(value):
    if not isinstance(value, str):
        return None
    value = value.strip()
    return value or None


def parse_record(obj):
    if not isinstance(obj, dict):
        raise ValueError("запись должна быть JSON-объектом")
    doc_id = clean(obj.get("id"))
    if doc_id is None:
        raise ValueError("id должен быть непустой строкой")
    version = obj.get("version")
    if isinstance(version, bool) or not isinstance(version, int) or version <= 0:
        raise ValueError("version должно быть положительным целым без bool")
    text = clean(obj.get("text"))
    if text is None:
        raise ValueError("text должен быть непустой строкой")
    return (doc_id, version), text


def ingest(path):
    accepted = duplicates = conflicts = errors = 0
    store = {}
    problems = []

    with open(path, "r", encoding="utf-8") as file:
        for number, line in enumerate(file, start=1):
            try:
                obj = json.loads(line)
                key, text = parse_record(obj)
            except (json.JSONDecodeError, ValueError) as exc:
                errors += 1
                problems.append((number, str(exc)))
                continue

            if key not in store:
                store[key] = text
                accepted += 1
            elif store[key] == text:
                duplicates += 1
            else:
                conflicts += 1

    return {
        "accepted": accepted,
        "duplicates": duplicates,
        "conflicts": conflicts,
        "errors": errors,
        "records": store,
        "problems": problems,
    }


def format_summary(stats):
    return (
        f"Принято: {stats['accepted']}\n"
        f"Дубликатов: {stats['duplicates']}\n"
        f"Конфликтов: {stats['conflicts']}\n"
        f"Ошибок: {stats['errors']}"
    )


def main(argv):
    if len(argv) != 2:
        print("Использование: python -m ingest <file.jsonl>", file=sys.stderr)
        return 2
    try:
        stats = ingest(argv[1])
    except OSError as exc:
        print(f"Не удалось прочитать файл: {exc}", file=sys.stderr)
        return 1
    print(format_summary(stats))
    for number, reason in stats["problems"]:
        print(f"Строка {number}: {reason}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

