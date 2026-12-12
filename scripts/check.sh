#!/bin/sh
set -e
cd "$(dirname "$0")/.."

echo "== Валидатор контента =="
python3 scripts/validate_content.py

echo "== Тесты лабораторной (эталонное решение) =="
python3 content/modules/01/lab/reference/test_ingest.py

if command -v osascript >/dev/null 2>&1; then
  echo "== JS: синтаксис =="
  python3 scripts/js_syntax_check.py
  echo "== JS: unit-проверки модели прогресса =="
  python3 scripts/js_unit_check.py
else
  echo "== JS-проверки пропущены (нет osascript) =="
fi

echo "OK: все проверки прошли"

