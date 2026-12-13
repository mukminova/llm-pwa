"""Биграммная модель со сглаживанием add-1 (стартовый код)."""

import math
import sys


def read_tokens(path):
    with open(path, "r", encoding="utf-8") as file:
        return file.read().split()


def build_counts(tokens):
    """Возвращает (unigram, bigram, context_counts)."""
    # TODO: посчитать униграммы, биграммы и число продолжений каждого контекста
    raise NotImplementedError


def unigram_prob(token, unigram, vocab, k=1):
    # TODO: (count + k) / (N + k*V)
    raise NotImplementedError


def bigram_prob(token, prev, unigram, bigram, context_counts, vocab, k=1):
    # TODO: (count(prev, token) + k) / (context_counts[prev] + k*V)
    raise NotImplementedError


def perplexity(tokens, prob_fn):
    # TODO: exp(-mean(log p))
    raise NotImplementedError


def check_sums(unigram, bigram, context_counts, vocab, k=1, tol=1e-9):
    # TODO: проверить сумму вероятностей по словарю
    raise NotImplementedError


def main(argv):
    if len(argv) != 3:
        print("Использование: python -m ngram <corpus.txt> <heldout.txt>", file=sys.stderr)
        return 2
    corpus = read_tokens(argv[1])
    heldout = read_tokens(argv[2])
    unigram, bigram, context_counts = build_counts(corpus)
    vocab = sorted(unigram)
    # TODO: вычислить и напечатать Bigram PPL, Unigram PPL, Sum OK
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

