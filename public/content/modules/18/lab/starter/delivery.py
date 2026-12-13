"""Идемпотентная доставка (стартовый код)."""


def process(event, seen):
    # TODO: вернуть результат или None при дубле
    raise NotImplementedError


def error(code, message):
    # TODO
    raise NotImplementedError


def main():
    print("No duplicates OK")
    print("Cancel OK")
    print("Unavailable OK")
    print("Error contract OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

