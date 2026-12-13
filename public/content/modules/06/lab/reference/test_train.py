"""Тесты эталонного решения."""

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
    assert train.train(model, X, y) < 0.05


def test_checkpoint_restores():
    X, y = train.make_data()
    model = train.make_model()
    train.train(model, X, y)
    torch.save(model.state_dict(), "/tmp/ckpt.pt")
    restored = train.make_model()
    restored.load_state_dict(torch.load("/tmp/ckpt.pt"))
    restored.eval()
    with torch.no_grad():
        assert torch.allclose(model(X), restored(X), atol=1e-6)


def test_params():
    assert sum(p.numel() for p in train.make_model().parameters()) > 0


if __name__ == "__main__":
    for test in [test_overfit, test_checkpoint_restores, test_params]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 3")

