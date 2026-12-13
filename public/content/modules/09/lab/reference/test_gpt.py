"""Тесты эталонного решения."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import gpt


def test_label_shift():
    train_x, train_y, val_x, val_y, _ = gpt.make_data()
    assert len(train_x) == len(train_y) and len(val_x) == len(val_y)


def test_real_split():
    train_x, _, val_x, _, _ = gpt.make_data()
    assert len(train_x) > 0 and len(val_x) > 0


def test_bigram_finite():
    train_x, train_y, val_x, val_y, vocab_size = gpt.make_data()
    loss = gpt.bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size)
    assert loss == loss and loss > 0


def test_forward_finite():
    train_x, _, _, _, vocab_size = gpt.make_data()
    model = gpt.make_model(vocab_size)
    with torch.no_grad():
        logits = model(torch.tensor(train_x).unsqueeze(0))
    assert torch.isfinite(logits).all()


def test_params():
    assert sum(p.numel() for p in gpt.make_model(5).parameters()) > 0


if __name__ == "__main__":
    tests = [test_label_shift, test_real_split, test_bigram_finite, test_forward_finite, test_params]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

