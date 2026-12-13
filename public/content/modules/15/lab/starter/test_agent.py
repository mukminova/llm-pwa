"""Тесты лабораторной."""

import agent


def test_stop_at_three():
    result = agent.run_agent([{"tool": "search_docs", "args": {"query": "x"}}] * 10)
    assert result["steps"] == 3


if __name__ == "__main__":
    test_stop_at_three()
    print("OK test_stop_at_three")
    print("Пройдено тестов: 1")

