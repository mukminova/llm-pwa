#!/usr/bin/env python3
"""Прогоняет unit-тесты модели прогресса и Markdown через JavaScriptCore (macOS).

Выполняет те же проверки, что и браузерный tests/tests.js, без Node.js.
"""

import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def transform(path):
    with open(path, "r", encoding="utf-8") as fh:
        source = fh.read()
    lines = []
    for line in source.split("\n"):
        if re.match(r"^\s*import\s+", line):
            continue
        lines.append(re.sub(r"\bexport\s+(async\s+)?(function|const|class)\b", r"\1\2", line))
    return "\n".join(lines)


def main():
    utils = transform(os.path.join(ROOT, "src/lib/utils.js"))
    progress = transform(os.path.join(ROOT, "src/lib/progress.js"))
    markdown = transform(os.path.join(ROOT, "src/lib/markdown.js"))

    harness = r"""
var results = [];
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
function eq(a, b, msg) { assert(JSON.stringify(a) === JSON.stringify(b), (msg || 'eq') + ' expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
function check(name, fn) { try { fn(); results.push('OK ' + name); } catch (e) { results.push('FAIL ' + name + ': ' + e.message); } }
function makeCourse(n) {
  var modules = [];
  for (var m = 1; m <= n; m++) {
    var id = String(m).padStart(2, '0');
    modules.push({ id: id, title: 'M' + id, published: true,
      items: ['01','02','03','04','05'].map(function (s) { return { id: id + '-' + s, required: true }; }) });
  }
  return { courseVersion: '1.0.0', modules: modules };
}
function comp(ids) { return new Set(ids); }
check('0 из 100', function () { var p = courseProgress(makeCourse(20), comp([])); eq([p.done, p.percent], [0, 0]); });
check('5 из 100 = 5 %', function () { var p = courseProgress(makeCourse(20), comp(['01-01','01-02','01-03','01-04','01-05'])); eq([p.done, p.percent], [5, 5]); });
check('4 из 100 = 4 %', function () { var p = courseProgress(makeCourse(20), comp(['01-01','01-02','01-03','01-04'])); eq([p.done, p.percent], [4, 4]); });
check('99 из 100 = 99 %', function () {
  var c = makeCourse(20); var all = []; c.modules.forEach(function (m) { m.items.forEach(function (i) { all.push(i.id); }); });
  var p = courseProgress(c, comp(all.filter(function (id) { return id !== '20-05'; })));
  eq([p.done, p.percent], [99, 99]);
});
check('100 из 100 = 100 %', function () {
  var c = makeCourse(20); var all = []; c.modules.forEach(function (m) { m.items.forEach(function (i) { all.push(i.id); }); });
  eq(courseProgress(c, comp(all)).done, 100);
});
check('порог теста 80 % без округления', function () {
  assert(testPassed(4, 5) === true); assert(testPassed(3, 5) === false);
  assert(testPassed(4, 6) === false); assert(testPassed(5, 6) === true);
});
check('состояние элемента', function () {
  var item = { id: '01-01', required: true };
  eq(itemState(item, undefined, [], null), 'not-started');
  eq(itemState(item, undefined, [{ id: 'a' }], null), 'in-progress');
  eq(itemState(item, { key: '1:01-01' }, [], null), 'done');
});
check('прогресс модуля 2 из 5', function () {
  var p = moduleProgress(makeCourse(1).modules[0], comp(['01-01', '01-02']));
  eq([p.done, p.total, p.percent], [2, 5, 40]);
});
check('findNextIncomplete', function () {
  eq(findNextIncomplete(makeCourse(2), comp(['01-01'])).id, '01-02');
});
check('markdown экранирует HTML', function () {
  var html = renderMarkdown('<script>alert(1)</script>');
  assert(html.indexOf('<script>') === -1 && html.indexOf('&lt;script&gt;') !== -1);
});
check('markdown заголовки и список', function () {
  var html = renderMarkdown('# Заголовок\n- один\n- два');
  assert(html.indexOf('<h1 id="sec-0">Заголовок</h1>') !== -1);
  assert(html.indexOf('<li>один</li>') !== -1 && html.indexOf('<li>два</li>') !== -1);
});
check('renderMath дробь', function () {
  var html = renderMath('\\frac{a}{b}');
  assert(html.indexOf('class="frac"') !== -1 && html.indexOf('>a</span>') !== -1);
});
results.join('\n');
"""

    script = utils + "\n" + progress + "\n" + markdown + "\n" + harness
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as fh:
        fh.write(script)
        tmp = fh.name
    try:
        result = subprocess.run(["osascript", "-l", "JavaScript", tmp], capture_output=True, text=True)
    finally:
        os.unlink(tmp)

    sys.stdout.write(result.stdout or "")
    if result.stderr:
        sys.stderr.write(result.stderr)
    failures = [line for line in (result.stdout or "").splitlines() if line.startswith("FAIL")]
    if result.returncode != 0 or failures:
        return 1
    print("OK: все unit-проверки прошли")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

