"""Набор из 60 вопросов и baseline (эталон)."""


def make_questions():
    return (
        [("normal", i) for i in range(20)]
        + [("ambiguous", i) for i in range(20)]
        + [("no_answer", i) for i in range(20)]
    )


def split(questions):
    groups = {}
    for group, index in questions:
        groups.setdefault(group, []).append((group, index))
    dev, test = [], []
    for group in groups.values():
        dev.extend(group[::2])
        test.extend(group[1::2])
    return dev, test


def baseline_abstain(questions):
    if not questions:
        return 0.0
    return sum(1 for group, _ in questions if group == "no_answer") / len(questions)


def main():
    questions = make_questions()
    dev, test = split(questions)
    print(f"Dev: {len(dev)}")
    print(f"Test: {len(test)}")
    print(f"Baseline abstain: {baseline_abstain(test):.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

