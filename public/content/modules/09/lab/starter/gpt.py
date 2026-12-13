"""Мини-GPT (стартовый код)."""

import torch
import torch.nn as nn


def make_data(vocab_size=8, length=32):
    ids = torch.randint(0, vocab_size, (length,))
    x = ids[:-1]
    y = ids[1:]
    return x, y, vocab_size


def make_model(vocab_size, d=16):
    # TODO: embedding, два блока, голова
    raise NotImplementedError


def main():
    x, y, vocab_size = make_data()
    model = make_model(vocab_size)
    print("Label shift OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

