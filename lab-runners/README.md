# Стенд для лабораторных 18–19

Поднимает Python inference API и Kotlin Spring Boot сервис.

## Состав

- `compose.yml` — Python API + Kafka (опционально).
- `inference/app.py` — FastAPI сервис с потоковой выдачей и контрактом ошибок.
- `kotlin/` — Spring Boot (WebFlux) приложение с контроллером, стримингом и отменой.
- `gatling/AssistantSimulation.scala` — нагрузочный сценарий.

## Запуск

```bash
cd lab-runners
docker compose up --build
```

Сборка Kotlin-образа скачивает Gradle-зависимости при первом запуске — нужен доступ к
Maven Central.

Проверка:

```bash
curl -N http://localhost:8000/generate?prompt=hello
curl -N http://localhost:8080/assistant?q=hello
```

Контракт ошибок: `POST /generate` с пустым промптом возвращает
`{"error":{"code":"invalid_request","message":"..."}}` и HTTP 400.

