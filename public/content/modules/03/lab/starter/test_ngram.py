"""Тесты лабораторной. Работают с pytest и как обычный скрипт."""

import os

import ngram


def corpus_path():
    return os.path.join(os.path.dirname(__file__), "..", "corpus.txt")


def heldout_path():
    return os.path.join(os.path.dirname(__file__), "..", "heldout.txt")


def test_sum_of_bigram_probs():
    tokens = ngram.read_tokens(corpus_path())
    unigram, bigram, context_counts = ngram.build_counts(tokens)
    vocab = sorted(unigram)
    for prev in vocab:
        total = sum(ngram.bigram_prob(w, prev, unigram, bigram, context_counts, vocab) for w in vocab)
        assert abs(total - 1.0) < 1e-9


def test_unseen_pair_nonzero():
    tokens = ngram.read_tokens(corpus_path())
    unigram, bigram, context_counts = ngram.build_counts(tokens)
    vocab = sorted(unigram)
    assert ngram.bigram_prob("a", "c", unigram, bigram, context_counts, vocab) > 0


def test_empty_corpus():
    unigram, bigram, context_counts = ngram.build_counts([])
    assert unigram == {} and bigram == {} and context_counts == {}


def test_both_ppl_finite():
    tokens = ngram.read_tokens(corpus_path())
    heldout = ngram.read_tokens(heldout_path())
    unigram, bigram, context_counts = ngram.build_counts(tokens)
    vocab = sorted(unigram)
    bp = ngram.perplexity(heldout, lambda w, prev: ngram.bigram_prob(w, prev, unigram, bigram, context_counts, vocab))
    up = ngram.perplexity(heldout, lambda w, prev: ngram.unigram_prob(w, unigram, vocab))
    assert bp > 0 and up > 0


def test_stable():
    first = ngram.main(["ngram.py", corpus_path(), heldout_path()])
    second = ngram.main(["ngram.py", corpus_path(), heldout_path()])
    assert first == second


if __name__ == "__main__":
    tests = [value for name, value in sorted(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

