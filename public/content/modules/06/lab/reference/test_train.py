"""Тесты эталонного решения."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import train


def test_distinct_examples():
    X, _ = train.make_data()
    assert torch.unique(X, dim=0).shape[0] == 16


def test_overfit():
    X, y = train.make_data()
    model = train.make_model()
    assert train.train(model, X, y) < 0.05


def test_checkpoint_logits_match():
    X, y = train.make_data()
    model = train.make_model()
    train.train(model, X, y)
    torch.save(model.state_dict(), "/tmp/ckpt.pt")
    restored = train.make_model()
    restored.load_state_dict(torch.load("/tmp/ckpt.pt"))
    restored.eval()
    with torch.no_grad():
        assert torch.allclose(model(X), restored(X), atol=1e-6)


def test_test_loss_finite():
    X, y = train.make_data()
    model = train.make_model()
    train.train(model, X, y)
    assert train.evaluate(model, X[12:], y[12:]) == train.evaluate(model, X[12:], y[12:])


if __name__ == "__main__":
    for test in [test_distinct_examples, test_overfit, test_checkpoint_logits_match, test_test_loss_finite]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 4")

