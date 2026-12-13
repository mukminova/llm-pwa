"""Тесты эталонного решения."""

import ops


def test_allowed():
    assert ops.allowed("reader", "search")
    assert not ops.allowed("reader", "delete")


def test_trace_clean():
    tr = ops.trace("search", ["doc-3"], 12)
    assert all("текст" not in str(value) for value in tr.values())


if __name__ == "__main__":
    for test in [test_allowed, test_trace_clean]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

