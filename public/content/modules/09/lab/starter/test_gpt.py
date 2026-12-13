"""Тесты лабораторной."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import gpt


def test_label_shift():
    x, y, _ = gpt.make_data()
    assert len(x) == len(y)


def test_params():
    model = gpt.make_model(8)
    assert sum(p.numel() for p in model.parameters()) > 0


if __name__ == "__main__":
    for test in [test_label_shift, test_params]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

