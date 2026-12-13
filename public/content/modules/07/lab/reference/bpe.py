"""Байтовый BPE (эталон)."""

from collections import Counter
import sys


def train(corpus, num_merges):
    vocab = {i: bytes([i]) for i in range(256)}
    merges = {}
    ids = list(corpus.encode("utf-8"))
    for _ in range(num_merges):
        pairs = Counter(zip(ids, ids[1:]))
        if not pairs:
            break
        pair = pairs.most_common(1)[0][0]
        new_id = len(vocab)
        vocab[new_id] = vocab[pair[0]] + vocab[pair[1]]
        merges[pair] = new_id
        merged = []
        i = 0
        while i < len(ids):
            if i + 1 < len(ids) and (ids[i], ids[i + 1]) == pair:
                merged.append(new_id)
                i += 2
            else:
                merged.append(ids[i])
                i += 1
        ids = merged
    return merges, vocab


def encode(text, merges):
    ids = list(text.encode("utf-8"))
    changed = True
    while changed:
        changed = False
        merged = []
        i = 0
        while i < len(ids):
            pair = (ids[i], ids[i + 1]) if i + 1 < len(ids) else None
            if pair in merges:
                merged.append(merges[pair])
                i += 2
                changed = True
            else:
                merged.append(ids[i])
                i += 1
        ids = merged
    return ids


def decode(ids, vocab):
    data = b"".join(vocab[i] for i in ids)
    return data.decode("utf-8")


def main(argv):
    if len(argv) != 3:
        print("Использование: python -m bpe <corpus.txt> <num_merges>", file=sys.stderr)
        return 2
    corpus = open(argv[1], encoding="utf-8").read()
    merges, vocab = train(corpus, int(argv[2]))
    samples = ["повтор доставка", "<event id=\"1\"/>", "😀", ""]
    ok = all(decode(encode(s, merges), vocab) == s for s in samples)
    before = sum(len(s.encode()) for s in samples)
    after = sum(len(encode(s, merges)) for s in samples)
    print("Roundtrip OK" if ok else "Roundtrip FAIL")
    print(f"Before: {before}")
    print(f"After: {after}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

