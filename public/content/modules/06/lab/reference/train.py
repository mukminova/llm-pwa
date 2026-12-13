"""Переобучение маленькой сети (эталон)."""

import torch
import torch.nn as nn


def make_data():
    X = torch.tensor([[float(i & 1), float((i >> 1) & 1)] for i in range(16)])
    y = (X[:, 0].long() ^ X[:, 1].long()).float().unsqueeze(1)
    return X, y


def make_model():
    return nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 1))


def train(model, X, y, steps=400):
    opt = torch.optim.Adam(model.parameters(), lr=0.05)
    criterion = nn.BCEWithLogitsLoss()
    loss = float("inf")
    for _ in range(steps):
        opt.zero_grad()
        loss = criterion(model(X), y)
        loss.backward()
        opt.step()
    return float(loss.item())


def main():
    X, y = make_data()
    model = make_model()
    loss = train(model, X, y)
    torch.save(model.state_dict(), "ckpt.pt")
    restored = make_model()
    restored.load_state_dict(torch.load("ckpt.pt"))
    restored.eval()
    with torch.no_grad():
        match = torch.allclose(model(X), restored(X), atol=1e-6)
    print("Overfit OK" if loss < 0.05 else "Overfit FAIL")
    print("Checkpoint OK")
    print("Eval match OK" if match else "Eval match FAIL")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

