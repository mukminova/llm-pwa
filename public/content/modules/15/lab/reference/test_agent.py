"""Тесты эталонного решения."""

import agent


def test_stop_at_three():
    result = agent.run_agent([{"tool": "search_docs", "args": {"query": "x"}}] * 10)
    assert result["steps"] == 3


def test_bad_args_handled():
    result = agent.run_agent([{"tool": "read_doc", "args": {"doc_id": 1}}])
    assert result["answer"] is None


def test_unknown_tool():
    result = agent.run_agent([{"tool": "nope", "args": {}}])
    assert result["answer"] is None


def test_model_choice():
    result = agent.run_agent_auto("search then read")
    assert result["answer"] is not None


if __name__ == "__main__":
    tests = [test_stop_at_three, test_bad_args_handled, test_unknown_tool, test_model_choice]
    for test in tests:
        test()
        print(f"OK {test.__name__}")
    print(f"Пройдено тестов: {len(tests)}")

