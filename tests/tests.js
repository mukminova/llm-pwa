import * as progress from '../src/lib/progress.js';
import { renderMarkdown, renderMath } from '../src/lib/markdown.js';

const results = [];

function assert(condition, message) {
  if (!condition) throw new Error(message || 'assertion failed');
}

function eq(actual, expected, message) {
  assert(JSON.stringify(actual) === JSON.stringify(expected),
    `${message || 'eq'} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

function check(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (error) {
    results.push({ name, ok: false, error: String(error && error.message ? error.message : error) });
  }
}

function makeCourse(moduleCount, doneIds = []) {
  const modules = [];
  for (let m = 1; m <= moduleCount; m++) {
    const id = String(m).padStart(2, '0');
    modules.push({
      id,
      title: `M${id}`,
      published: true,
      items: ['01', '02', '03', '04', '05'].map((suffix) => ({ id: `${id}-${suffix}`, required: true })),
    });
  }
  return { courseVersion: '1.0.0', modules };
}

function completions(ids) {
  return new Set(ids);
}

check('0 из 100 даёт 0 %', () => {
  const course = makeCourse(20);
  const p = progress.courseProgress(course, completions([]));
  eq({ done: p.done, total: p.total, percent: p.percent }, { done: 0, total: 100, percent: 0 });
});

check('5 из 100 даёт 5 %', () => {
  const course = makeCourse(20);
  const p = progress.courseProgress(course, completions(['01-01', '01-02', '01-03', '01-04', '01-05']));
  eq(p.done, 5);
  eq(p.percent, 5);
});

check('4 из 100 даёт 4 %', () => {
  const course = makeCourse(20);
  const p = progress.courseProgress(course, completions(['01-01', '01-02', '01-03', '01-04']));
  eq(p.done, 4);
  eq(p.percent, 4);
});

check('99 из 100 даёт 99 %, курс не завершён', () => {
  const course = makeCourse(20);
  const all = course.modules.flatMap((m) => m.items.map((i) => i.id));
  const done = all.filter((id) => id !== '20-05');
  const p = progress.courseProgress(course, completions(done));
  eq(p.done, 99);
  eq(p.percent, 99);
  assert(p.done < p.total);
});

check('100 из 100 даёт 100 %', () => {
  const course = makeCourse(20);
  const all = course.modules.flatMap((m) => m.items.map((i) => i.id));
  const p = progress.courseProgress(course, completions(all));
  eq(p.done, 100);
  eq(p.percent, 100);
});

check('4 из 5 в тесте — зачёт (ровно 80 %), 3 из 5 — нет', () => {
  assert(progress.testPassed(4, 5) === true);
  assert(progress.testPassed(3, 5) === false);
});

check('4 из 6 — не зачёт, 5 из 6 — зачёт (без округления)', () => {
  assert(progress.testPassed(4, 6) === false);
  assert(progress.testPassed(5, 6) === true);
});

check('состояние элемента: not-started → in-progress → done', () => {
  const item = { id: '01-01', required: true };
  eq(progress.itemState(item, undefined, [], null), 'not-started');
  eq(progress.itemState(item, undefined, [{ id: 'a' }], null), 'in-progress');
  eq(progress.itemState(item, { key: '1:01-01' }, [], null), 'done');
});

check('прогресс модуля 2 из 5 = 40 %', () => {
  const module = makeCourse(1).modules[0];
  const p = progress.moduleProgress(module, completions(['01-01', '01-02']));
  eq({ done: p.done, total: p.total, percent: p.percent }, { done: 2, total: 5, percent: 40 });
});

check('findNextIncomplete возвращает первый незачтённый элемент', () => {
  const course = makeCourse(2);
  const next = progress.findNextIncomplete(course, completions(['01-01']));
  eq(next.id, '01-02');
});

check('markdown экранирует произвольный HTML', () => {
  const html = renderMarkdown('<script>alert(1)</script>');
  assert(!html.includes('<script>'));
  assert(html.includes('&lt;script&gt;'));
});

check('markdown рендерит заголовки и списки', () => {
  const html = renderMarkdown('# Заголовок\n- один\n- два');
  assert(html.includes('<h1>Заголовок</h1>'));
  assert(html.includes('<li>один</li>'));
  assert(html.includes('<li>два</li>'));
});

check('renderMath строит дробь', () => {
  const html = renderMath('\\frac{a}{b}');
  assert(html.includes('class="frac"'));
  assert(html.includes('>a</span>'));
  assert(html.includes('>b</span>'));
});

const failed = results.filter((r) => !r.ok);
document.getElementById('out').innerHTML = results.map((r) =>
  `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? 'OK' : 'FAIL'} — ${r.name}${r.ok ? '' : `: ${r.error}`}</li>`).join('');
document.getElementById('summary').textContent =
  `Пройдено ${results.length - failed.length} из ${results.length}${failed.length ? ` · не пройдено: ${failed.length}` : ''}`;
document.title = failed.length ? 'FAIL' : 'PASS';

