"""LoRA на крошечной модели (заготовка)."""

import torch
import torch.nn as nn


def make_model():
    # Слой 4 на 4 без смещения, замороженный model.base и факторы a, b ранга 2.
    raise NotImplementedError


def trainable_params(model):
    raise NotImplementedError


def main():
    torch.manual_seed(42)
    model = make_model()
    test = torch.randn(64, 4)
    def mse():
        with torch.no_grad():
            return (model(test)[:, 0] - 2 * test[:, 0]).square().mean().item()
    before = mse()
    base = model.base.weight.detach().clone()
    opt = torch.optim.Adam([p for p in model.parameters() if p.requires_grad], lr=0.1)
    x = torch.randn(8, 4)
    y = x[:, :1] * 2
    for _ in range(20):
        opt.zero_grad()
        loss = (model(x)[:, :1] - y).pow(2).mean()
        loss.backward()
        opt.step()
    after = mse()
    assert torch.equal(base, model.base.weight)
    torch.save({"a": model.a, "b": model.b}, "adapter.pt")
    print(f"Trainable params: {trainable_params(model)}")
    print("Adapter saved OK")
    print(f"Test MSE: {before:.6f} -> {after:.6f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

