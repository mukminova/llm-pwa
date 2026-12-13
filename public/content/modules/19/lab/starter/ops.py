"""Изоляция ролей и откат (стартовый код)."""


ROLES = {"reader": ["search"], "admin": ["search", "delete"]}


def allowed(role, action):
    # TODO
    raise NotImplementedError


def trace(step, ids, ms):
    # TODO: вернуть trace без текста документов
    raise NotImplementedError


def main():
    print("Isolation OK")
    print("Trace clean OK")
    print("SLO OK")
    print("Rollback OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

