"""Биграммная модель со сглаживанием add-1 (эталон)."""

import math
import sys


def read_tokens(path):
    with open(path, "r", encoding="utf-8") as file:
        return file.read().split()


def build_counts(tokens):
    unigram = {}
    bigram = {}
    context_counts = {}
    for index, token in enumerate(tokens):
        unigram[token] = unigram.get(token, 0) + 1
        if index + 1 < len(tokens):
            pair = (token, tokens[index + 1])
            bigram[pair] = bigram.get(pair, 0) + 1
            context_counts[token] = context_counts.get(token, 0) + 1
    return unigram, bigram, context_counts


def unigram_prob(token, unigram, vocab, k=1):
    total = sum(unigram.values())
    return (unigram.get(token, 0) + k) / (total + k * len(vocab))


def bigram_prob(token, prev, unigram, bigram, context_counts, vocab, k=1):
    denominator = context_counts.get(prev, 0) + k * len(vocab)
    return (bigram.get((prev, token), 0) + k) / denominator


def perplexity(tokens, prob_fn):
    if not tokens:
        return float("inf")
    log_sum = 0.0
    for index, token in enumerate(tokens):
        prev = tokens[index - 1] if index > 0 else None
        log_sum += math.log(prob_fn(token, prev))
    return math.exp(-log_sum / len(tokens))


def check_sums(unigram, bigram, context_counts, vocab, k=1, tol=1e-9):
    total = sum(unigram.values())
    if abs(sum(unigram_prob(w, unigram, vocab, k) for w in vocab) - 1.0) > tol:
        return False
    for prev in vocab:
        s = sum(bigram_prob(w, prev, unigram, bigram, context_counts, vocab, k) for w in vocab)
        if abs(s - 1.0) > tol:
            return False
    return True


def main(argv):
    if len(argv) != 3:
        print("Использование: python -m ngram <corpus.txt> <heldout.txt>", file=sys.stderr)
        return 2
    corpus = read_tokens(argv[1])
    heldout = read_tokens(argv[2])
    unigram, bigram, context_counts = build_counts(corpus)
    vocab = sorted(unigram)
    bigram_fn = lambda w, prev: bigram_prob(w, prev, unigram, bigram, context_counts, vocab)
    unigram_fn = lambda w, prev: unigram_prob(w, unigram, vocab)
    bigram_ppl = perplexity(heldout, bigram_fn)
    unigram_ppl = perplexity(heldout, unigram_fn)
    sums_ok = check_sums(unigram, bigram, context_counts, vocab)
    print(f"Bigram PPL: {bigram_ppl:.3f}")
    print(f"Unigram PPL: {unigram_ppl:.3f}")
    print("Sum OK" if sums_ok else "Sum FAIL")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

