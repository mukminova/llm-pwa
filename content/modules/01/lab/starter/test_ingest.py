"""Тесты лабораторной. Работают и с pytest, и как обычный скрипт."""

import json
import os
import tempfile

import ingest


def write_temp(lines):
    handle = tempfile.NamedTemporaryFile("w", suffix=".jsonl", delete=False, encoding="utf-8")
    handle.write("\n".join(lines))
    handle.close()
    return handle.name


def test_empty_file():
    path = write_temp([])
    try:
        stats = ingest.ingest(path)
        assert stats["accepted"] == 0
        assert stats["errors"] == 0
    finally:
        os.unlink(path)


def test_same_id_different_versions():
    path = write_temp([
        '{"id": "api", "version": 1, "text": "a"}',
        '{"id": "api", "version": 2, "text": "b"}',
    ])
    try:
        stats = ingest.ingest(path)
        assert stats["accepted"] == 2
        assert len(stats["records"]) == 2
    finally:
        os.unlink(path)


def test_invalid_json_and_bool_and_whitespace():
    path = write_temp([
        "not-json",
        '{"id": "x", "version": true, "text": "a"}',
        '{"id": "  ", "version": 1, "text": "a"}',
        '{"id": "y", "version": 1, "text": "   "}',
    ])
    try:
        stats = ingest.ingest(path)
        assert stats["errors"] == 4
        assert stats["accepted"] == 0
    finally:
        os.unlink(path)


def test_sample_summary():
    path = os.path.join(os.path.dirname(__file__), "..", "sample.jsonl")
    stats = ingest.ingest(path)
    assert stats["accepted"] == 2
    assert stats["duplicates"] == 1
    assert stats["conflicts"] == 1
    assert stats["errors"] == 2


def test_repeated_run_is_stable():
    path = os.path.join(os.path.dirname(__file__), "..", "sample.jsonl")
    first = ingest.ingest(path)
    second = ingest.ingest(path)
    assert first == second


if __name__ == "__main__":
    tests = [value for name, value in sorted(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

