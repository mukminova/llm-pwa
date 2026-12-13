"""Тесты лабораторной."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import train


def test_overfit():
    X, y = train.make_data()
    model = train.make_model()
    loss = train.train(model, X, y)
    assert loss < 0.05


def test_params():
    model = train.make_model()
    assert sum(p.numel() for p in model.parameters()) > 0


if __name__ == "__main__":
    for test in [test_overfit, test_params]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

