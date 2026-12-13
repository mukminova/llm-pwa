"""Тесты эталонного решения."""

import sys

try:
    import torch
except ImportError:
    print("SKIP: torch not installed")
    sys.exit(0)

import gpt


def test_label_shift_content():
    train_x, train_y, val_x, val_y, _ = gpt.make_data()
    train_seq = train_x + [train_y[-1]]
    val_seq = val_x + [val_y[-1]]
    assert train_y == train_seq[1:] and val_y == val_seq[1:]


def test_checkpoint_logits_match():
    train_x, train_y, val_x, val_y, vocab_size = gpt.make_data()
    model = gpt.make_model(vocab_size)
    gpt.train_model(model, train_x, train_y, val_x, val_y, steps=10, every=10)
    torch.save(model.state_dict(), "/tmp/gpt.pt")
    restored = gpt.make_model(vocab_size)
    restored.load_state_dict(torch.load("/tmp/gpt.pt"))
    restored.eval()
    with torch.no_grad():
        assert torch.allclose(model(torch.tensor(train_x).unsqueeze(0)), restored(torch.tensor(train_x).unsqueeze(0)), atol=1e-5)


def test_curves():
    train_x, train_y, val_x, val_y, vocab_size = gpt.make_data()
    model = gpt.make_model(vocab_size)
    _, _, train_curve, val_curve = gpt.train_model(model, train_x, train_y, val_x, val_y, steps=20, every=10)
    assert len(train_curve) == 2 and len(val_curve) == 2


def test_bigram_finite():
    train_x, train_y, val_x, val_y, vocab_size = gpt.make_data()
    assert gpt.bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size) > 0


def test_params():
    assert sum(p.numel() for p in gpt.make_model(7).parameters()) > 0


if __name__ == "__main__":
    tests = [test_label_shift_content, test_checkpoint_logits_match, test_curves, test_bigram_finite, test_params]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

