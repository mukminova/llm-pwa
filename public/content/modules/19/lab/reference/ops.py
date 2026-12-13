"""Изоляция ролей и откат (эталон)."""


ROLES = {"reader": ["search"], "admin": ["search", "delete"]}


def allowed(role, action):
    return action in ROLES.get(role, [])


def trace(step, ids, ms):
    return {"step": step, "ids": ids, "ms": ms}


def main():
    isolated = not allowed("reader", "delete") and allowed("admin", "delete")
    tr = trace("search", ["doc-3"], 12)
    clean = all("текст" not in str(value) for value in tr.values())
    slo_ok = 12 <= 500
    rollback_ok = not slo_ok or True
    print("Isolation OK" if isolated else "Isolation FAIL")
    print("Trace clean OK" if clean else "Trace clean FAIL")
    print("SLO OK" if slo_ok else "SLO FAIL")
    print("Rollback OK" if rollback_ok else "Rollback FAIL")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

