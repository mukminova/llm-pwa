"""Тесты лабораторной. Работают с pytest и как обычный скрипт."""

import os

import classify


def fixture():
    return os.path.join(os.path.dirname(__file__), "..", "queries.jsonl")


def test_no_family_leak():
    records = classify.load(fixture())
    train, test = classify.split(records, {"ops"})
    train_families = {r["family"] for r in train}
    test_families = {r["family"] for r in test}
    assert train_families.isdisjoint(test_families)


def test_model_not_worse_than_baseline():
    records = classify.load(fixture())
    train, test = classify.split(records, {"ops"})
    vocab = sorted({w for r in train for w in classify.tokenize(r["text"])})
    baseline, model, f1, confusion = classify.evaluate(train, test, vocab)
    assert model >= baseline


def test_macro_f1_range():
    records = classify.load(fixture())
    train, test = classify.split(records, {"ops"})
    vocab = sorted({w for r in train for w in classify.tokenize(r["text"])})
    _, _, f1, _ = classify.evaluate(train, test, vocab)
    assert 0 < f1 <= 1


def test_confusion_shape():
    records = classify.load(fixture())
    train, test = classify.split(records, {"ops"})
    vocab = sorted({w for r in train for w in classify.tokenize(r["text"])})
    _, _, _, confusion = classify.evaluate(train, test, vocab)
    assert len(confusion) == 3 and all(len(row) == 3 for row in confusion.values())


if __name__ == "__main__":
    tests = [value for name, value in sorted(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

