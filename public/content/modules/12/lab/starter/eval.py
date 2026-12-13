"""Набор из 60 вопросов и baseline (стартовый код)."""


def make_questions():
    # TODO: 20 normal, 20 ambiguous, 20 no_answer
    raise NotImplementedError


def split(questions):
    # TODO: dev/test поровну внутри групп
    raise NotImplementedError


def baseline_abstain(questions):
    # TODO: доля, где воздержание уместно
    raise NotImplementedError


def main():
    questions = make_questions()
    dev, test = split(questions)
    print(f"Dev: {len(dev)}")
    print(f"Test: {len(test)}")
    print(f"Baseline abstain: {baseline_abstain(test):.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

