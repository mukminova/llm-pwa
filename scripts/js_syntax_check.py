#!/usr/bin/env python3
"""Синтаксическая проверка JS-модулей без Node.js.

Использует JavaScriptCore через `osascript -l JavaScript` (только macOS).
Компилирует каждый модуль функцией Function и сообщает об ошибках синтаксиса.
"""

import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS_DIRS = [
    ROOT,
    os.path.join(ROOT, "src"),
    os.path.join(ROOT, "tests"),
]
SKIP = set()


def transform(source):
    lines = []
    for line in source.split("\n"):
        if re.match(r"^\s*import\s+", line):
            continue
        line = re.sub(r"\bexport\s+(async\s+)?(function|const|class)\b", r"\1\2", line)
        lines.append(line)
    return "\n".join(lines)


def main():
    files = set()
    for directory in JS_DIRS:
        for dirpath, _, names in os.walk(directory):
            for name in names:
                if name.endswith(".js") and name not in SKIP:
                    files.add(os.path.join(dirpath, name))
    files = sorted(files)

    checks = []
    for path in files:
        rel = os.path.relpath(path, ROOT)
        with open(path, "r", encoding="utf-8") as fh:
            code = transform(fh.read())
        checks.append(f"results.push(check({json.dumps(rel)}, {json.dumps(code)}));")

    script = (
        "var results = [];\n"
        "function check(name, code) {\n"
        "  try { new Function(code); return name + ': OK'; }\n"
        "  catch (e) { return name + ': FAIL: ' + e.message; }\n"
        "}\n"
        + "\n".join(checks)
        + "\nresults.join('\\n');\n"
    )

    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as fh:
        fh.write(script)
        tmp = fh.name
    try:
        result = subprocess.run(
            ["osascript", "-l", "JavaScript", tmp],
            capture_output=True,
            text=True,
        )
    finally:
        os.unlink(tmp)

    sys.stdout.write(result.stdout or "")
    if result.stderr:
        sys.stderr.write(result.stderr)
    failures = [line for line in (result.stdout or "").splitlines() if ": FAIL" in line]
    if result.returncode != 0 or failures:
        return 1
    print(f"OK: синтаксис {len(files)} JS-файлов")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

