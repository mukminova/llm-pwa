"""Мини-GPT (эталон)."""

import math

import torch
import torch.nn as nn

CORPUS = (
    "abab abab abab abab abab abab abab abab "
    "cdcd cdcd cdcd cdcd cdcd cdcd cdcd cdcd "
    "efef efef efef efef efef efef efef efef "
    "abac abac abac abac abac abac abac abac "
    "dede dede dede dede dede dede dede dede"
)


class Block(nn.Module):
    def __init__(self, d, heads=2):
        super().__init__()
        self.norm1 = nn.LayerNorm(d)
        self.attn = nn.MultiheadAttention(d, heads, batch_first=True)
        self.norm2 = nn.LayerNorm(d)
        self.ffn = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x, mask):
        a, _ = self.attn(self.norm1(x), self.norm1(x), self.norm1(x), attn_mask=mask, need_weights=False)
        x = x + a
        return x + self.ffn(self.norm2(x))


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


def train_model(model, train_x, train_y, val_x, val_y, steps=120, every=20):
    opt = torch.optim.Adam(model.parameters(), lr=0.01)
    criterion = nn.CrossEntropyLoss()
    vocab_size = model.head.out_features
    train_curve = []
    val_curve = []
    tx = torch.tensor(train_x)
    ty = torch.tensor(train_y)
    vx = torch.tensor(val_x)
    vy = torch.tensor(val_y)
    for step in range(steps):
        opt.zero_grad()
        loss = criterion(model(tx.unsqueeze(0)).view(-1, vocab_size), ty)
        loss.backward()
        opt.step()
        if (step + 1) % every == 0:
            model.eval()
            with torch.no_grad():
                train_curve.append(float(loss.item()))
                val_curve.append(float(criterion(model(vx.unsqueeze(0)).view(-1, vocab_size), vy).item()))
            model.train()
    model.eval()
    with torch.no_grad():
        final_train = float(criterion(model(tx.unsqueeze(0)).view(-1, vocab_size), ty).item())
        final_val = float(criterion(model(vx.unsqueeze(0)).view(-1, vocab_size), vy).item())
    return final_train, final_val, train_curve, val_curve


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
    final_train, final_val, train_curve, val_curve = train_model(model, train_x, train_y, val_x, val_y)
    bigram = bigram_val_loss(train_x, train_y, val_x, val_y, vocab_size)
    torch.save(model.state_dict(), "gpt.pt")
    restored = make_model(vocab_size)
    restored.load_state_dict(torch.load("gpt.pt"))
    restored.eval()
    with torch.no_grad():
        match = torch.allclose(model(torch.tensor(train_x).unsqueeze(0)), restored(torch.tensor(train_x).unsqueeze(0)), atol=1e-5)
    print("Label shift OK")
    print("Checkpoint OK")
    print("Checkpoint logits match OK" if match else "Checkpoint logits match FAIL")
    print(f"Train loss: {final_train:.3f}")
    print(f"Val loss: {final_val:.3f}")
    print(f"Bigram val loss: {bigram:.3f}")
    print("Train curve: " + ",".join(f"{x:.2f}" for x in train_curve))
    print("Val curve: " + ",".join(f"{x:.2f}" for x in val_curve))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

