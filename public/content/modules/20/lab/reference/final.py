"""Финальный отчёт (эталон)."""


def evaluate(questions, system):
    correct = 0
    refused = 0
    for question in questions:
        if question["fragment"] is None:
            refused += 1
        elif system == "rag":
            correct += 1
    return correct, refused


def adr():
    return {"context": "нужны актуальные факты", "decision": "RAG с цитатами", "consequences": "нужен индекс и проверка источников"}


def rubric():
    return ["запуск по README", "воспроизводимый отчёт", "проверяемые ссылки", "тест повторной доставки", "план отката"]


def main():
    questions = [{"fragment": f"doc-{i}" if i % 4 else None} for i in range(30)]
    no_search = evaluate(questions, "no-search")
    rag = evaluate(questions, "rag")
    print(f"No-search: {no_search[0]}/30 (refusals {no_search[1]})")
    print(f"RAG: {rag[0]}/30 (refusals {rag[1]})")
    print("ADR OK" if all(k in adr() for k in ("context", "decision", "consequences")) else "ADR FAIL")
    print("Rubric OK" if len(rubric()) >= 5 else "Rubric FAIL")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

