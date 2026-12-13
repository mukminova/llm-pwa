import final


def test_comparison():
    yes = dict(action="answer", verified=True)
    no = dict(action="answer", verified=False)
    refusal = dict(action="refuse", verified=True)
    rows = [dict(id=i, expected="answer", plain=yes, rag=no) for i in range(30)]
    rows[0].update(expected="refuse", plain=refusal, rag=refusal)
    rows[1].update(expected="clarify", plain=no, rag=dict(action="clarify", verified=True))
    assert final.evaluate(rows, "plain") == (29, 1, 1)
    assert final.evaluate(rows, "rag") == (2, 1, 1)
    assert final.report(rows)[0].startswith("No-search: 29/30")
    for r in rows:
        r["plain"], r["rag"] = r["rag"], r["plain"]
    assert final.evaluate(rows, "rag") == (29, 1, 1)
    assert final.evaluate([dict(expected="answer", rag=refusal)], "rag") == (0, 1, 0)
    for invalid in [rows[:-1], rows[:-1] + [rows[0]]]:
        try:
            final.report(invalid)
        except ValueError:
            continue
        raise AssertionError("invalid input accepted")


if __name__ == "__main__":
    test_comparison()
    print("OK")
