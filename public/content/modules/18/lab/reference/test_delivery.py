"""Тесты эталонного решения."""

import delivery


def test_no_duplicates():
    seen = set()
    assert delivery.process({"key": "a"}, seen) is not None
    assert delivery.process({"key": "a"}, seen) is None


def test_error_contract():
    err = delivery.error("model_unavailable", "нет модели")
    assert err["error"]["code"] == "model_unavailable"


if __name__ == "__main__":
    for test in [test_no_duplicates, test_error_contract]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

