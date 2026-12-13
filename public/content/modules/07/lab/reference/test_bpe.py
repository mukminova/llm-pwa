"""Тесты эталонного решения."""

import os

import bpe


def corpus():
    with open(os.path.join(os.path.dirname(__file__), "..", "corpus.txt"), encoding="utf-8") as f:
        return f.read()


def test_roundtrip():
    merges, vocab = bpe.train(corpus(), 64)
    for sample in ["повтор доставка", "<event id=\"1\"/>", "😀", ""]:
        assert bpe.decode(bpe.encode(sample, merges), vocab) == sample


def test_shorter():
    merges, _ = bpe.train(corpus(), 64)
    text = "повтор доставка"
    assert len(bpe.encode(text, merges)) < len(text.encode())


if __name__ == "__main__":
    for test in [test_roundtrip, test_shorter]:
        test()
        print(f"OK {test.__name__}")
    print("Пройдено тестов: 2")

