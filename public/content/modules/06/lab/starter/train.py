"""Переобучение маленькой сети (стартовый код)."""

import torch
import torch.nn as nn


def make_data():
    X = torch.tensor([[float((i >> k) & 1) for k in range(4)] for i in range(16)])
    y = (X.sum(dim=1) % 2).float().unsqueeze(1)
    return X, y


def make_model():
    # TODO: Linear(4,16) -> ReLU -> Linear(16,1)
    raise NotImplementedError


def train(model, X, y):
    # TODO: цикл обучения до loss < 0.05
    raise NotImplementedError


def evaluate(model, X, y):
    # TODO: loss в eval
    raise NotImplementedError


def main():
    X, y = make_data()
    model = make_model()
    loss = train(model, X, y)
    print("Overfit OK" if loss < 0.05 else "Overfit FAIL")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

