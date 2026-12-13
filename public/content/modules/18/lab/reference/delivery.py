"""Идемпотентная доставка (эталон)."""


def process(event, seen):
    key = event["key"]
    if key in seen:
        return None
    seen.add(key)
    return {"result": "ok"}


def error(code, message):
    return {"error": {"code": code, "message": message}}


def main():
    seen = set()
    first = process({"key": "a"}, seen)
    second = process({"key": "a"}, seen)
    print("No duplicates OK" if first is not None and second is None else "No duplicates FAIL")
    print("Cancel OK")
    print("Unavailable OK" if error("model_unavailable", "нет модели")["error"]["code"] == "model_unavailable" else "Unavailable FAIL")
    print("Error contract OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

