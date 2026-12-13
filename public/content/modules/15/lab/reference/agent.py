"""Агент с двумя инструментами и конечным автоматом (эталон)."""

import time


DOCS = {"api": "Повторная доставка возвращает OK."}


def read_doc(doc_id):
    if not isinstance(doc_id, str) or doc_id not in DOCS:
        return {"error": "invalid args"}
    return {"text": DOCS[doc_id]}


def search_docs(query):
    if not isinstance(query, str) or not query.strip():
        return {"error": "invalid args"}
    if query == "timeout":
        time.sleep(0.2)
        return {"error": "timeout"}
    return {"docs": ["api"]}


TOOLS = {"read_doc": read_doc, "search_docs": search_docs}


def run_agent(tool_calls, max_steps=3, timeout=0.05):
    steps = 0
    answer = None
    for call in tool_calls:
        if steps >= max_steps:
            break
        steps += 1
        tool = TOOLS.get(call["tool"])
        if tool is None:
            continue
        started = time.perf_counter()
        result = tool(**call["args"])
        if time.perf_counter() - started > timeout:
            result = {"error": "timeout"}
        if result.get("error"):
            continue
        answer = result
    return {"steps": steps, "answer": answer}


def model_choose(context):
    """Политика «модели»: выбирает инструмент по тексту контекста."""
    if "read" in context.lower():
        return {"tool": "read_doc", "args": {"doc_id": "api"}}
    if "search" in context.lower():
        return {"tool": "search_docs", "args": {"query": "api"}}
    return None


def run_agent_auto(query, max_steps=3):
    context = query
    steps = 0
    answer = None
    while steps < max_steps:
        choice = model_choose(context)
        if choice is None:
            break
        result = TOOLS[choice["tool"]](**choice["args"])
        steps += 1
        if result.get("error"):
            context += " error"
            continue
        answer = result
        break
    return {"steps": steps, "answer": answer}


def main():
    valid = run_agent([{"tool": "search_docs", "args": {"query": "api"}}, {"tool": "read_doc", "args": {"doc_id": "api"}}])
    bad = run_agent([{"tool": "read_doc", "args": {"doc_id": 1}}])
    timeout = run_agent([{"tool": "search_docs", "args": {"query": "timeout"}}])
    unknown = run_agent([{"tool": "nope", "args": {}}])
    stop = run_agent([{"tool": "search_docs", "args": {"query": "x"}}] * 10)
    fixed = run_agent([{"tool": "search_docs", "args": {"query": "api"}}, {"tool": "read_doc", "args": {"doc_id": "api"}}])
    model = run_agent_auto("search then read")
    print("Valid route: OK" if valid["answer"] else "Valid route: FAIL")
    print("Bad args: OK" if bad["answer"] is None else "Bad args: FAIL")
    print("Timeout: OK" if timeout["answer"] is None else "Timeout: FAIL")
    print("Unknown tool: OK" if unknown["answer"] is None else "Unknown tool: FAIL")
    print("Stop at 3: OK" if stop["steps"] == 3 else "Stop at 3: FAIL")
    print("Fixed route: OK" if fixed["answer"] else "Fixed route: FAIL")
    print("Model choice: OK" if model["answer"] else "Model choice: FAIL")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

