"""Тесты эталонного решения."""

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
    assert sum(p.numel() for p in gpt.make_model(8).parameters()) > 0


def test_forward_finite():
    x, _, vocab_size = gpt.make_data()
    model = gpt.make_model(vocab_size)
    with torch.no_grad():
        logits = model(x.unsqueeze(0))
    assert torch.isfinite(logits).all()


if __name__ == "__main__":
    for test in [test_label_shift, test_params, test_forward_finite]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

