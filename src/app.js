import { loadCourse, findItem, loadContent, loadText } from './lib/course.js';
import * as db from './lib/db.js';
import { uid, escapeHtml } from './lib/utils.js';
import { testPassed } from './lib/progress.js';
import { renderCourse } from './views/course.js';
import { renderModule } from './views/module.js';
import { renderLesson } from './views/lesson.js';
import { renderTest, beginRetry, endRetry } from './views/test.js';
import { renderLab, labDispatch, labInputDispatch, labRubricDispatch, getDraft } from './views/lab.js';
import { renderAbout, renderPractice, renderProgress, renderSettings, renderNotFound } from './views/misc.js';

let ctx = null;
let lastSave = 0;
let currentPath = '/';
const scrollMemory = new Map();
let scrollSaveTimer = null;

async function loadState() {
  const [course, completions, attempts, drafts] = await Promise.all([
    loadCourse(),
    db.getAll('completions'),
    db.getAll('attempts'),
    db.getAll('drafts'),
  ]);
  const currentCompletions = completions.filter((c) => c.courseVersion === course.courseVersion);
  const completionByItem = new Map(currentCompletions.map((c) => [c.itemId, c]));
  const completedIds = new Set(currentCompletions.map((c) => c.itemId));
  const attemptsByItem = new Map();
  for (const attempt of attempts) {
    if (!attemptsByItem.has(attempt.itemId)) attemptsByItem.set(attempt.itemId, []);
    attemptsByItem.get(attempt.itemId).push(attempt);
  }
  const draftsByItem = new Map(drafts.map((d) => [d.itemId, d]));
  return {
    course,
    completionByItem,
    completedIds,
    attemptsByItem,
    draftsByItem,
    loadContent,
    loadText,
    currentItem: null,
    currentContent: null,
  };
}

function parseRoute(pathname) {
  const clean = pathname.split('?')[0];
  const parts = clean.split('/').filter(Boolean);
  if (parts.length === 0 || (parts.length === 1 && parts[0] === 'course')) return { name: 'course' };
  if (parts[0] === 'modules' && parts[2] === 'items' && parts[3]) return { name: 'item', moduleId: parts[1], itemId: parts[3] };
  if (parts[0] === 'modules' && parts[1]) return { name: 'module', moduleId: parts[1] };
  if (parts[0] === 'practice') return { name: 'practice' };
  if (parts[0] === 'progress') return { name: 'progress' };
  if (parts[0] === 'settings') return { name: 'settings' };
  if (parts[0] === 'about') return { name: 'about' };
  return { name: 'notfound' };
}

function navActive(name) {
  if (name === 'practice') return 'practice';
  if (name === 'progress') return 'progress';
  if (name === 'settings') return 'settings';
  return 'course';
}

function renderNav(name) {
  const active = navActive(name);
  const items = [
    ['course', 'Курс', '/course'],
    ['practice', 'Практика', '/practice'],
    ['progress', 'Прогресс', '/progress'],
    ['settings', 'Настройки', '/settings'],
  ];
  return `<header class="topnav"><nav class="wrap topnav-inner" aria-label="Основная навигация">
    ${items.map(([id, label, href]) =>
      `<a href="${href}" ${id === active ? 'aria-current="page"' : ''}>${escapeHtml(label)}</a>`).join('')}
  </nav></header>`;
}

async function renderItem(route) {
  const item = findItem(ctx.course, route.moduleId, route.itemId);
  if (!item) return renderNotFound();
  const module = ctx.course.modules.find((m) => m.id === route.moduleId);
  if (!module || !module.published) return renderNotFound();
  await markOpened(item);
  ctx.currentItem = item;
  const content = await loadContent(item);
  if (!content) return renderNotFound();
  ctx.currentContent = content;
  if (item.kind === 'lesson') {
    const markdown = await loadText(`/content/modules/${module.id}/lessons/${content.markdownPath}`);
    return renderLesson(ctx, item, content, markdown);
  }
  if (item.kind === 'test') return renderTest(ctx, item, content);
  if (item.kind === 'lab') return renderLab(ctx, item, content);
  return renderNotFound();
}

async function markOpened(item) {
  if (ctx.completedIds.has(item.id)) return;
  const attempts = ctx.attemptsByItem.get(item.id) || [];
  if (attempts.some((attempt) => attempt.kind === 'open')) return;
  const attempt = { id: uid(), itemId: item.id, kind: 'open', submittedAt: Date.now() };
  await db.saveAttempt(attempt);
  if (!ctx.attemptsByItem.has(item.id)) ctx.attemptsByItem.set(item.id, []);
  ctx.attemptsByItem.get(item.id).push(attempt);
}

async function render() {
  const route = parseRoute(location.pathname);
  currentPath = location.pathname;
  const app = document.getElementById('app');
  let html;
  let title = 'LLM-инженер';
  if (route.name === 'course') {
    html = renderCourse(ctx);
    title = 'Программа курса · LLM-инженер';
  } else if (route.name === 'module') {
    const module = ctx.course.modules.find((m) => m.id === route.moduleId);
    html = await renderModule(ctx, route.moduleId);
    title = module ? `${module.title} · LLM-инженер` : 'Модуль не найден';
  } else if (route.name === 'item') {
    html = await renderItem(route);
    const item = findItem(ctx.course, route.moduleId, route.itemId);
    title = item ? `${item.title} · LLM-инженер` : 'Элемент не найден';
  } else if (route.name === 'practice') {
    html = renderPractice(ctx);
    title = 'Практика · LLM-инженер';
  } else if (route.name === 'progress') {
    html = renderProgress(ctx);
    title = 'Прогресс · LLM-инженер';
  } else if (route.name === 'settings') {
    html = renderSettings(ctx);
    title = 'Настройки · LLM-инженер';
  } else if (route.name === 'about') {
    html = renderAbout();
    title = 'О курсе · LLM-инженер';
  } else {
    html = renderNotFound();
    title = 'Страница не найдена';
  }
  app.innerHTML = `${renderNav(route.name)}<main id="main">${html}</main>`;
  document.title = title;
  if (route.name === 'course') {
    window.scrollTo(0, scrollMemory.get('/course') ?? 0);
  } else if (route.name === 'item') {
    const saved = localStorage.getItem(`scroll:${route.moduleId}:${route.itemId}`);
    window.scrollTo(0, saved !== null ? Number(saved) : 0);
  } else {
    window.scrollTo(0, 0);
  }
}

async function refresh() {
  ctx = await loadState();
  await render();
}

function completionFor(item, method) {
  return {
    key: `${ctx.course.courseVersion}:${item.id}`,
    itemId: item.id,
    courseVersion: ctx.course.courseVersion,
    completedAt: Date.now(),
    method,
  };
}

async function submitExercise(form) {
  const item = ctx.currentItem;
  const lesson = ctx.currentContent;
  if (!item || !lesson || lesson.kind !== 'lesson') return;
  const raw = new FormData(form).get('exercise');
  if (raw === null) {
    alert('Выберите вариант ответа.');
    return;
  }
  const selected = Number(raw);
  if (Number.isNaN(selected)) return;
  const correct = selected === lesson.exercise.correctIndex;
  const attempt = {
    id: uid(),
    itemId: item.id,
    kind: 'exercise',
    submittedAt: Date.now(),
    selected,
    passed: correct,
  };
  await db.saveAttempt(attempt);
  await refresh();
}

async function submitReview(form, questionIndex) {
  const item = ctx.currentItem;
  const lesson = ctx.currentContent;
  if (!item || !lesson || lesson.kind !== 'lesson') return;
  const question = lesson.questions[questionIndex];
  const raw = new FormData(form).get(`q${questionIndex}`);
  if (raw === null) {
    alert('Выберите вариант ответа.');
    return;
  }
  const selected = Number(raw);
  if (Number.isNaN(selected)) return;
  const attempt = {
    id: uid(),
    itemId: item.id,
    kind: 'review',
    questionIndex,
    submittedAt: Date.now(),
    selected,
    passed: selected === question.correctIndex,
  };
  await db.saveAttempt(attempt);
  await refresh();
}

async function finishLesson(itemId) {
  const item = findItem(ctx.course, ctx.currentItem ? ctx.currentItem.moduleId : null, itemId);
  if (!item) return;
  if (ctx.completedIds.has(item.id)) return;
  const completion = completionFor(item, 'auto');
  await db.saveCompletion(completion);
  await refresh();
}

async function submitTest(form) {
  const item = ctx.currentItem;
  const test = ctx.currentContent;
  if (!item || !test || test.kind !== 'test') return;
  const formData = new FormData(form);
  const answers = test.questions.map((_, index) => {
    const raw = formData.get(`q${index}`);
    return raw === null ? null : Number(raw);
  });
  if (answers.some((answer) => answer === null)) {
    alert('Ответьте на все вопросы теста.');
    return;
  }
  const total = test.questions.length;
  const correct = answers.filter((answer, index) => answer === test.questions[index].correctIndex).length;
  const passed = testPassed(correct, total, test.passThreshold ?? 0.8);
  const attempt = {
    id: uid(),
    itemId: item.id,
    kind: 'test',
    submittedAt: Date.now(),
    answers,
    correct,
    total,
    passed,
    method: 'auto',
  };
  const completion = passed ? completionFor(item, 'auto') : null;
  await db.saveAttempt(attempt, completion);
  endRetry(item.id);
  await refresh();
}

async function copyCode(button) {
  const code = button.closest('.codeblock').querySelector('code');
  const text = code ? (code.dataset.code || code.textContent) : '';
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Скопировано';
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    button.textContent = 'Скопировано';
  }
  setTimeout(() => { button.textContent = 'Копировать'; }, 1500);
}

async function downloadLabFile(path, name) {
  const url = `/content/modules/${ctx.currentItem.moduleId}/lab/${path}`;
  const text = await loadText(url);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

async function previewLabFile(path, name, target) {
  const url = `/content/modules/${ctx.currentItem.moduleId}/lab/${path}`;
  const text = await loadText(url);
  const container = document.querySelector(target) || document.querySelector('[data-role="lab-reference"]');
  if (container) {
    container.innerHTML = `<figure class="codeblock">
      <figcaption>${escapeHtml(name)}
        <button class="code-copy" type="button" data-action="copy-code" aria-label="Скопировать код">Копировать</button>
      </figcaption>
      <pre><code data-code="${escapeHtml(text)}">${escapeHtml(text)}</code></pre>
    </figure>`;
  }
}

async function importLabReport(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    alert('Битый JSON: не удалось разобрать файл отчёта.');
    return;
  }
  if (data && typeof data !== 'object') {
    alert('Отчёт должен быть объектом JSON.');
    return;
  }
  const item = ctx.currentItem;
  const draft = getDraft(ctx, item.id);
  if (typeof data.stdout === 'string') draft.stdout = data.stdout;
  if (typeof data.report === 'string') draft.report = data.report;
  await db.saveDraft(item.id, JSON.stringify(draft));
  await refresh();
  document.querySelectorAll('.tab').forEach((el) => el.setAttribute('aria-selected', String(el.dataset.tab === 'solution')));
  document.querySelectorAll('.tab-panel').forEach((el) => { el.hidden = el.dataset.panel !== 'solution'; });
}

async function navigate(path) {
  if (scrollSaveTimer) {
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
  }
  const route = parseRoute(location.pathname);
  if (route.name === 'course') {
    scrollMemory.set('/course', window.scrollY);
  } else if (route.name === 'item') {
    localStorage.setItem(`scroll:${route.moduleId}:${route.itemId}`, String(window.scrollY));
  }
  history.pushState({}, '', path);
  await render();
}

document.addEventListener('click', async (event) => {
  const hashAnchor = event.target.closest('a[href^="#"]');
  if (hashAnchor) {
    const id = hashAnchor.getAttribute('href').slice(1);
    const element = document.getElementById(id);
    if (element) {
      element.setAttribute('tabindex', '-1');
      element.focus({ preventScroll: true });
    }
    return;
  }

  if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    const pathAnchor = event.target.closest('a[href^="/"]');
    if (pathAnchor && !pathAnchor.target) {
      event.preventDefault();
      await navigate(pathAnchor.getAttribute('href'));
      return;
    }
  }

  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'copy-code') {
    await copyCode(target);
    return;
  }
  if (action === 'finish-lesson') {
    await finishLesson(target.dataset.item);
    return;
  }
  if (action === 'retry-test') {
    if (ctx.currentItem) beginRetry(ctx.currentItem.id);
    await refresh();
    return;
  }
  if (action === 'download-lab-file') {
    await downloadLabFile(target.dataset.path, target.dataset.name);
    return;
  }
  if (action === 'preview-lab-file') {
    const inReview = target.closest('[data-panel="review"]');
    await previewLabFile(target.dataset.path, target.dataset.name,
      inReview ? '[data-role="lab-reference"]' : '[data-role="lab-preview"]');
    return;
  }
  if (action.startsWith('lab-')) {
    const result = await labDispatch(ctx, action, target);
    if (result === 'rerender') await refresh();
    return;
  }
});

document.addEventListener('submit', async (event) => {
  const form = event.target.closest ? event.target.closest('form') : null;
  if (!form || !form.dataset.action) return;
  const action = form.dataset.action;
  if (action === 'submit-exercise') {
    event.preventDefault();
    await submitExercise(form);
  } else if (action === 'submit-review') {
    event.preventDefault();
    await submitReview(form, Number(form.dataset.q));
  } else if (action === 'submit-test') {
    event.preventDefault();
    await submitTest(form);
  }
});

document.addEventListener('input', async (event) => {
  const target = event.target;
  if (target.matches('[data-input]')) {
    const now = Date.now();
    if (now - lastSave < 300) {
      clearTimeout(target._saveTimer);
      target._saveTimer = setTimeout(() => labInputDispatch(ctx, event), 300);
      return;
    }
    lastSave = now;
    await labInputDispatch(ctx, event);
  }
});

document.addEventListener('change', async (event) => {
  const target = event.target;
  if (target.matches('[data-rubric]')) {
    await labRubricDispatch(ctx, event);
  }
  if (target.matches('[data-action="import-lab-report"]')) {
    await importLabReport(target);
  }
});

window.addEventListener('scroll', () => {
  const route = parseRoute(location.pathname);
  if (route.name === 'course') {
    scrollMemory.set('/course', window.scrollY);
    return;
  }
  if (route.name === 'item') {
    if (scrollSaveTimer) return;
    scrollSaveTimer = setTimeout(() => {
      scrollSaveTimer = null;
      localStorage.setItem(`scroll:${route.moduleId}:${route.itemId}`, String(window.scrollY));
    }, 300);
  }
});

window.addEventListener('popstate', () => {
  render().catch((error) => {
    document.getElementById('app').innerHTML =
      `<div class="panel"><h1>Ошибка</h1><p>${escapeHtml(error.message)}</p></div>`;
  });
});

async function boot() {
  try {
    ctx = await loadState();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    await render();
  } catch (error) {
    document.getElementById('app').innerHTML =
      `<div class="panel"><h1>Не удалось запустить приложение</h1>
      <p>${escapeHtml(error.message)}</p>
      <p>Запускайте через локальный сервер: <code>python3 serve.py 8000</code>, затем откройте http://localhost:8000.</p></div>`;
  }
}

boot();

