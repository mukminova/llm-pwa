"""Paired assessment of independently graded responses."""
import json
import sys


def evaluate(rows, system):
    correct = refused = appropriate = 0
    for row in rows:
        expected = row["expected"]
        result = row[system]
        action = result["action"]
        for value in (expected, action):
            if value not in ("answer", "clarify", "refuse"):
                raise ValueError("unknown action")
        if type(result["verified"]) is not bool:
            raise ValueError("expected boolean grade")
        correct += int(action == expected and result["verified"])
        refused += int(action == "refuse")
        appropriate += int(expected == "refuse" and action == "refuse" and result["verified"])
    return correct, refused, appropriate


def report(rows):
    if len(rows) != 30 or len({r["id"] for r in rows}) != 30:
        raise ValueError("expected 30 distinct ids")
    needed = sum(r["expected"] == "refuse" for r in rows)
    results = []
    for key, name in (("plain", "No-search"), ("rag", "RAG")):
        correct, refused, appropriate = evaluate(rows, key)
        rate = f"{appropriate}/{needed}" if needed else "n/a"
        results.append(f"{name}: {correct}/30, refusals {refused}/30, appropriate refusals {rate}")
    return results


def main():
    with open(sys.argv[1], encoding="utf-8") as file:
        rows = [json.loads(line) for line in file if line.strip()]
    for line in report(rows):
        print(line)


if __name__ == "__main__":
    main()
