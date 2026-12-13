#!/bin/sh
set -e
cd "$(dirname "$0")/.."

echo "== Валидатор контента =="
python3 scripts/validate_content.py

echo "== Тесты лабораторных (эталонные решения) =="
for test_file in public/content/modules/*/lab/reference/test_*.py; do
  echo "-- $test_file"
  python3 "$test_file"
done

echo "== JS/TS: сборка и тесты выполняются на машине пользователя =="
echo "    npm install && npm run build && npm test && npm run e2e"

echo "OK: все проверки прошли"

