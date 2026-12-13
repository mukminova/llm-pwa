"""Сравнение стратегий разбиения (эталон)."""


def docs():
    documents = [
        "Сервис обрабатывает события и сохраняет результат.\nПри повторной доставке сервис возвращает тот же результат для одной версии документа.",
        "Миграция схемы запускается отдельной задачей.\nМиграция выполняется отдельной Job до деплоя новой версии кода, чтобы откат был возможен.",
        "Инцидент регистрируется в журнале с контекстом.\nИнцидент помечается версией API, на которой он возник, и сохраняется в журнале.",
    ]
    queries = ["какой результат возвращает повторная доставка", "когда миграция выполняется отдельной Job", "чем помечается инцидент"]
    gold = ["тот же результат", "до деплоя", "версией API"]
    return documents, queries, gold


def fixed_chunks(doc, size=8):
    words = doc.split()
    return [" ".join(words[i:i + size]) for i in range(0, len(words), size)]


def paragraph_chunks(doc):
    return [part for part in doc.split("\n") if part.strip()]


def retrieve(chunks, query):
    qt = set(query.split())
    return max(chunks, key=lambda chunk: len(qt & set(chunk.split())))


def main():
    documents, queries, gold = docs()
    fixed_hit = sum(1 for doc, query, g in zip(documents, queries, gold) if g in retrieve(fixed_chunks(doc), query))
    para_hit = sum(1 for doc, query, g in zip(documents, queries, gold) if g in retrieve(paragraph_chunks(doc), query))
    print(f"Fixed hit: {fixed_hit}/3")
    print(f"Paragraph hit: {para_hit}/3")
    misses = [query for doc, query, g in zip(documents, queries, gold) if g not in retrieve(fixed_chunks(doc), query)]
    print(f"Miss analysis: {', '.join(misses)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

