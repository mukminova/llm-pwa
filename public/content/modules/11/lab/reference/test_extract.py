"""Тесты эталонного решения."""

import extract


def test_incident():
    assert extract.extract("инцидент api v2") == {"type": "incident", "version": 2}


def test_missing_version():
    assert extract.extract("поиск api") == {"type": "search", "version": None}


def test_valid():
    assert extract.is_valid({"type": "search", "version": None})
    assert not extract.is_valid({"type": 1, "version": None})


if __name__ == "__main__":
    for test in [test_incident, test_missing_version, test_valid]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

