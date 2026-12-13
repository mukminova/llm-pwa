# Инструкция запуска лабораторных 16–20

Лабораторные в `public/content/modules/<id>/lab/` — проверяемые CPU-версии. Ниже —
как запустить их, а также реальные варианты для JVM-интеграции (18), нагрузочного
теста (19) и сквозного Compose-стенда.

## 1. Общие шаги

```bash
cd /Users/a.gryaznova/work/llm-pwa
npm install
npm run build
npm test
npm run e2e            # сначала: npx playwright install chromium
npm run check:content
```

Python-лабораторные:

```bash
python3 -m pip install -r requirements.txt
python3 -m pip install -r requirements-torch.txt
```

Запуск конкретной лабораторной (пример для модуля 16):

```bash
cd public/content/modules/16/lab
python3 -m lora
python3 test_lora.py
```

## 2. Модуль 16 — LoRA

Требуется `torch`. CPU-версия достаточна:

```bash
python3 -m pip install torch
cd public/content/modules/16/lab
python3 -m lora
```

Реальный LoRA на Hugging Face-модели требует сети и больше памяти; CPU-пример из
лабораторной проверяет сам механизм: заморозка базы, обучение только A и B, сохранение
адаптера.

## 3. Модуль 17 — инференс

CPU-лабораторная моделирует батчи. Для настоящих измерений используйте локальную
модель через `transformers` (требует сети для скачивания весов):

```bash
python3 -m pip install transformers
python3 lab-runners/measure_inference.py
```

Скрипт измеряет TTFT и токены/с на вашем железе, если модель доступна; иначе печатает
инструкцию.

## 4. Модуль 18 — JVM-интеграция (Compose + Kotlin + Python + Kafka)

См. `lab-runners/README.md`. Поднимает Python inference API и Kotlin Spring Boot
сервис. Сквозной сценарий: запрос → Python → стриминг в Kotlin → ответ.

## 5. Модуль 19 — Gatling

```bash
cd lab-runners/gatling
# установите Gatling и положите сценарий в user-files/simulations
```

Сценарий `AssistantSimulation.scala` гоняет запросы к inference API и считает p95.

## 6. Модуль 20 — защита

Соберите отчёт по шаблону в `docs/final-report.md`, зафиксируйте версии и команды,
добавьте ADR и пятиминутное демо.

