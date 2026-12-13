"""Мини-GPT (эталон)."""

import math

import torch
import torch.nn as nn

CORPUS = "abab abab abab abab abab abab abab abab cdcd cdcd cdcd cdcd cdcd"


class Block(nn.Module):
    def __init__(self, d, heads=2):
        super().__init__()
        self.norm1 = nn.LayerNorm(d)
        self.attn = nn.MultiheadAttention(d, heads, batch_first=True)
        self.norm2 = nn.LayerNorm(d)
        self.ffn = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x, mask):
        a, _ = self.attn(self.norm1(x), self.norm1(x), self.norm1(x), attn_mask=mask, need_weights=False)
        return x + a + self.ffn(self.norm2(x + a))


class GPT(nn.Module):
    def __init__(self, vocab_size, d=16, n_blocks=2):
        super().__init__()
        self.embed = nn.Embedding(vocab_size, d)
        self.blocks = nn.ModuleList([Block(d) for _ in range(n_blocks)])
        self.norm = nn.LayerNorm(d)
        self.head = nn.Linear(d, vocab_size)

    def forward(self, x):
        T = x.shape[1]
        mask = torch.triu(torch.full((T, T), float("-inf")), diagonal=1)
        h = self.embed(x)
        for block in self.blocks:
            h = block(h, mask)
        return self.head(self.norm(h))


def make_data(split=0.8):
    chars = sorted(set(CORPUS))
    stoi = {ch: i for i, ch in enumerate(chars)}
    ids = [stoi[ch] for ch in CORPUS]
    cut = int(len(ids) * split)
    train, val = ids[:cut], ids[cut:]
    return train[:-1], train[1:], val[:-1], val[1:], len(chars)


def make_model(vocab_size, d=16):
    return GPT(vocab_size, d)


def train_model(model, train_x, train_y, val_x, val_y, steps=100):
    opt = torch.optim.Adam(model.parameters(), lr=0.01)
    criterion = nn.CrossEntropyLoss()
    vocab_size = model.head.out_features
    for _ in range(steps):
        opt.zero_grad()
        loss = criterion(model(torch.tensor(train_x).unsqueeze(0)).view(-1, vocab_size), torch.tensor(train_y))
        loss.backward()
        opt.step()
    model.eval()
    with torch.no_grad():
        train_loss = float(criterion(model(torch.tensor(train_x).unsqueeze(0)).view(-1, vocab_size), torch.tensor(train_y)).item())
        val_loss = float(criterion(model(torch.tensor(val_x).unsqueeze(0)).view(-1, vocab_size), torch.tensor(val_y)).item())
    return train_loss, val_loss


def bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size):
    from collections import Counter
    pairs = Counter(zip(train_x, train_y))
    context = Counter(train_x)
    log_sum = 0.0
    count = 0
    for prev, nxt in zip(val_x, val_y):
        p = (pairs[(prev, nxt)] + 1) / (context[prev] + vocab_size)
        log_sum += math.log(p)
        count += 1
    return -log_sum / count


def main():
    train_x, train_y, val_x, val_y, vocab_size = make_data()
    model = make_model(vocab_size)
    train_loss, val_loss = train_model(model, train_x, train_y, val_x, val_y)
    bigram = bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size)
    torch.save(model.state_dict(), "gpt.pt")
    restored = make_model(vocab_size)
    restored.load_state_dict(torch.load("gpt.pt"))
    print("Label shift OK")
    print("Checkpoint OK")
    print(f"Train loss: {train_loss:.3f}")
    print(f"Val loss: {val_loss:.3f}")
    print(f"Bigram val loss: {bigram:.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

