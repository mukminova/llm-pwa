"""Тесты лабораторной."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import lora


def test_trainable_less_than_total():
    model = lora.make_model()
    total = sum(p.numel() for p in model.parameters())
    trainable = lora.trainable_params(model)
    assert trainable < total


if __name__ == "__main__":
    test_trainable_less_than_total()
    print("OK test_trainable_less_than_total")
    print("Пройдено тестов: 1")

