"""Paired assessment of independently graded responses."""
import json
import sys


def evaluate(rows, system):
    raise NotImplementedError


def report(rows):
    raise NotImplementedError


def main():
    with open(sys.argv[1], encoding="utf-8") as file:
        rows = [json.loads(line) for line in file if line.strip()]
    for line in report(rows):
        print(line)


if __name__ == "__main__":
    main()
