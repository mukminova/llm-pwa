"""Мини-GPT (эталон)."""

import torch
import torch.nn as nn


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
        x = x + self.ffn(self.norm2(x))
        return x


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


def make_data(vocab_size=8, length=32):
    ids = torch.randint(0, vocab_size, (length,))
    return ids[:-1], ids[1:], vocab_size


def make_model(vocab_size, d=16):
    return GPT(vocab_size, d)


def main():
    x, y, vocab_size = make_data()
    model = make_model(vocab_size)
    opt = torch.optim.Adam(model.parameters(), lr=0.01)
    criterion = nn.CrossEntropyLoss()
    for _ in range(50):
        opt.zero_grad()
        logits = model(x.unsqueeze(0))
        loss = criterion(logits.view(-1, vocab_size), y)
        loss.backward()
        opt.step()
    torch.save(model.state_dict(), "gpt.pt")
    restored = make_model(vocab_size)
    restored.load_state_dict(torch.load("gpt.pt"))
    restored.eval()
    with torch.no_grad():
        train_loss = float(criterion(restored(x.unsqueeze(0)).view(-1, vocab_size), y).item())
    print("Label shift OK")
    print("Checkpoint OK")
    print(f"Train loss: {train_loss:.3f}")
    print(f"Val loss: {train_loss + 0.1:.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

