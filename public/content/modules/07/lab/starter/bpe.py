"""Байтовый BPE (стартовый код)."""

import sys


def train(corpus, num_merges):
    # TODO: вернуть словарь merges: pair -> новый id, и vocab: id -> bytes
    raise NotImplementedError


def encode(text, merges):
    # TODO: байты -> id с применением слияний
    raise NotImplementedError


def decode(ids, vocab):
    # TODO: id -> байты -> строка
    raise NotImplementedError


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

