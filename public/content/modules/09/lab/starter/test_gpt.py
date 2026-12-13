"""Тесты лабораторной."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import gpt


def test_label_shift():
    train_x, train_y, val_x, val_y, _ = gpt.make_data()
    assert len(train_x) == len(train_y)
    assert len(val_x) == len(val_y)


def test_params():
    assert sum(p.numel() for p in gpt.make_model(5).parameters()) > 0


if __name__ == "__main__":
    for test in [test_label_shift, test_params]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

