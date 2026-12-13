"""Тесты эталонного решения."""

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
    assert lora.trainable_params(model) < total


def test_adapter_changes_output():
    model = lora.make_model()
    x = torch.ones(4)
    before = model(x).detach().clone()
    with torch.no_grad():
        model.b += 0.5
    assert not torch.allclose(before, model(x).detach())


if __name__ == "__main__":
    for test in [test_trainable_less_than_total, test_adapter_changes_output]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

