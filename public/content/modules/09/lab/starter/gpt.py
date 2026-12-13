"""Мини-GPT (стартовый код)."""

import torch
import torch.nn as nn

CORPUS = "abab abab abab abab abab abab abab abab cdcd cdcd cdcd cdcd cdcd"


def make_data(split=0.8):
    # TODO: токенизировать CORPUS, разбить на train/val, вернуть x/y со сдвигом
    raise NotImplementedError


def make_model(vocab_size, d=16):
    # TODO: embedding, два блока с causal-маской, голова
    raise NotImplementedError


def train_model(model, train_x, train_y, val_x, val_y, steps=100):
    # TODO: вернуть train_loss, val_loss
    raise NotImplementedError


def bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size):
    # TODO: add-1 сглаживание и средняя cross-entropy на val
    raise NotImplementedError


def main():
    (train_x, train_y, val_x, val_y, vocab_size) = make_data()
    model = make_model(vocab_size)
    train_loss, val_loss = train_model(model, train_x, train_y, val_x, val_y)
    bigram = bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size)
    print("Label shift OK")
    print("Checkpoint OK")
    print(f"Train loss: {train_loss:.3f}")
    print(f"Val loss: {val_loss:.3f}")
    print(f"Bigram val loss: {bigram:.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

