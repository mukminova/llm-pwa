"""LoRA на крошечной модели (стартовый код)."""

import torch
import torch.nn as nn


def make_model():
    # TODO: линейный слой + адаптер A,B
    raise NotImplementedError


def trainable_params(model):
    # TODO: число параметров с requires_grad
    raise NotImplementedError


def main():
    model = make_model()
    print(f"Trainable params: {trainable_params(model)}")
    print("Adapter saved OK")
    print("Quality changed OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

