"""Потоковый импортёр JSONL для корпуса документации."""

import json
import sys


def clean(value):
    """Возвращает очищенную строку или None, если значение не подходит."""
    if not isinstance(value, str):
        return None
    value = value.strip()
    return value or None


def parse_record(obj):
    """Разбирает запись и возвращает (key, text).

    key — кортеж (id, version), text — очищенный текст.
    Поднимает ValueError с причиной, если запись невалидна.
    """
    # TODO: проверьте, что obj — словарь, id и text непустые строки,
    # version — положительное целое и не bool.
    raise NotImplementedError


def ingest(path):
    """Читает файл и возвращает сводку.

    Результат — словарь с ключами accepted, duplicates, conflicts, errors,
    records и problems.
    """
    accepted = duplicates = conflicts = errors = 0
    store = {}
    problems = []

    # TODO: откройте файл в UTF-8, пройдите по строкам с номерами,
    # классифицируйте каждую запись и заполните store/problems.

    return {
        "accepted": accepted,
        "duplicates": duplicates,
        "conflicts": conflicts,
        "errors": errors,
        "records": store,
        "problems": problems,
    }


def format_summary(stats):
    """Форматирует сводку в четыре строки."""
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

