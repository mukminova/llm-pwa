#!/bin/sh
set -e
cd "$(dirname "$0")/.."

echo "== Валидатор контента =="
python3 scripts/validate_content.py

echo "== Тесты лабораторных (эталонные решения) =="
for test_file in public/content/modules/*/lab/reference/test_*.py; do
  echo "-- $test_file"
  output=$(python3 "$test_file" 2>&1)
  echo "$output"
  if printf '%s' "$output" | grep -q 'SKIP'; then
    echo "ERROR: лабораторная пропущена (SKIP). Установите зависимости и перезапустите." >&2
    exit 1
  fi
done

echo "== JS/TS: сборка и тесты выполняются на машине пользователя =="
echo "    npm install && npm run build && npm test && npm run e2e"

echo "OK: все проверки прошли"

