import { renderMarkdown } from '../lib/markdown.js';
import { breadcrumb } from '../components.js';
import { escapeHtml, uid } from '../lib/utils.js';
import { saveDraft, getByKey } from '../lib/db.js';

function defaultDraft() {
  return { report: '', stdout: '', rubric: [] };
}

export function getDraft(ctx, itemId) {
  const draft = ctx.draftsByItem.get(itemId);
  if (!draft || typeof draft.content !== 'string') return defaultDraft();
  try {
    const parsed = JSON.parse(draft.content);
    return { ...defaultDraft(), ...parsed };
  } catch {
    return defaultDraft();
  }
}

function normalize(value) {
  return String(value).toLowerCase().replace(/\s+/g, '');
}

function checkStdout(stdout, markers) {
  const text = normalize(stdout);
  return (markers || []).map((marker) => {
    const ok = text.includes(normalize(marker));
    return { marker, ok };
  });
}

function filesHtml(lab) {
  return (lab.files || []).map((file) => `
    <div class="lab-file-row">
      <span class="lab-file-name">${escapeHtml(file.name)}</span>
      <button class="btn" type="button" data-action="download-lab-file"
        data-path="${escapeHtml(file.path)}" data-name="${escapeHtml(file.name)}">Скачать</button>
      <button class="btn" type="button" data-action="preview-lab-file"
        data-path="${escapeHtml(file.path)}" data-name="${escapeHtml(file.name)}">Посмотреть</button>
    </div>`).join('');
}

function tabsHtml(active) {
  const tabs = [
    ['condition', 'Условие'],
    ['solution', 'Моё решение'],
    ['check', 'Проверка'],
    ['review', 'Разбор'],
  ];
  return `<div class="tabs" role="tablist">${tabs.map(([id, label]) =>
    `<button class="tab" role="tab" aria-selected="${id === active}" data-action="lab-tab" data-tab="${id}">${escapeHtml(label)}</button>`).join('')}
  </div>`;
}

function rubricHtml(draft, rubric) {
  return rubric.map((item, index) => `
    <label class="rubric-item">
      <input type="checkbox" data-rubric="${index}" ${draft.rubric.includes(index) ? 'checked' : ''}>
      <span>${escapeHtml(item)}</span>
    </label>`).join('');
}

export async function renderLab(ctx, item, lab) {
  const module = ctx.course.modules.find((m) => m.id === item.moduleId);
  const draft = getDraft(ctx, item.id);
  const statement = await ctx.loadText(`/content/modules/${item.moduleId}/lab/${lab.markdownPath}`);
  const active = 'condition';

  const head = `
    <div class="item-head">
      <p class="breadcrumb">${breadcrumb([
        { label: 'Курс', href: '#/course' },
        { label: module.title, href: `#/modules/${module.id}` },
        { label: item.title, href: `#/modules/${module.id}/items/${item.id}` },
      ])}</p>
      <h1>${escapeHtml(item.title)}</h1>
      <p class="item-time">${item.minutes} минут</p>
    </div>`;

  const condition = `
    <div class="tab-panel" data-panel="condition">
      <div class="markdown">${renderMarkdown(statement)}</div>
      <h3>Файлы лабораторной</h3>
      ${filesHtml(lab)}
      <div data-role="lab-preview"></div>
      <h3>Рубрика «зачтено, если…»</h3>
      <ul class="check-list">${(lab.rubric || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
    </div>`;

  const solution = `
    <div class="tab-panel" data-panel="solution" hidden>
      <label class="field-label" for="lab-report">Отчёт (что сделано, какие решения приняты)</label>
      <textarea class="field" id="lab-report" data-input="lab-report">${escapeHtml(draft.report)}</textarea>
      <label class="field-label" for="lab-stdout">Вывод команды <code>python -m ingest sample.jsonl</code></label>
      <textarea class="field" id="lab-stdout" data-input="lab-stdout"
        placeholder="Принято: 2&#10;Дубликатов: 1&#10;Конфликтов: 1&#10;Ошибок: 2">${escapeHtml(draft.stdout)}</textarea>
      <label class="field-label">Подтверждение обязательных пунктов</label>
      ${rubricHtml(draft, lab.rubric || [])}
      <label class="field-label" for="lab-import">Или импортировать JSON-отчёт</label>
      <input class="field" type="file" id="lab-import" accept="application/json,.json" data-action="import-lab-report">
      <p class="save-note" data-role="save-note">Черновик сохраняется автоматически.</p>
    </div>`;

  const check = `
    <div class="tab-panel" data-panel="check" hidden>
      <p>Проверка: заполнен ли отчёт, соответствует ли вывод команды ожидаемому и отмечены ли все пункты рубрики.</p>
      <button class="btn primary" type="button" data-action="lab-check">Проверить</button>
      <div data-role="lab-results"></div>
    </div>`;

  const review = `
    <div class="tab-panel" data-panel="review" hidden>
      <p>Эталонное решение и разбор. Открыты отдельно от проверки.</p>
      <button class="btn" type="button" data-action="preview-lab-file"
        data-path="${escapeHtml(lab.referencePath)}" data-name="ingest.py (эталон)">Показать эталон</button>
      <div data-role="lab-reference"></div>
    </div>`;

  return `<div class="item-page">
    ${head}
    <div class="panel">
      ${tabsHtml(active)}
      ${condition}${solution}${check}${review}
    </div>
  </div>`;
}

export async function labDispatch(ctx, action, target) {
  const item = ctx.currentItem;
  if (!item || item.kind !== 'lab') return null;
  const lab = ctx.currentContent;
  const draft = getDraft(ctx, item.id);

  if (action === 'lab-tab') {
    const tab = target.dataset.tab;
    document.querySelectorAll('.tab').forEach((el) => el.setAttribute('aria-selected', String(el.dataset.tab === tab)));
    document.querySelectorAll('.tab-panel').forEach((el) => {
      el.hidden = el.dataset.panel !== tab;
    });
    return 'handled';
  }

  if (action === 'lab-check') {
    const resultsEl = document.querySelector('[data-role="lab-results"]');
    const stdoutOk = checkStdout(draft.stdout, lab.expectedMarkers || []);
    const allStdout = stdoutOk.every((r) => r.ok);
    const reportOk = draft.report.trim().length > 0;
    const rubricOk = (lab.rubric || []).every((_, index) => draft.rubric.includes(index));
    const allOk = allStdout && reportOk && rubricOk;

    const rows = [
      `<li>Отчёт заполнен: ${reportOk ? 'да' : 'нет'}</li>`,
      ...stdoutOk.map((r) => `<li>Вывод содержит «${escapeHtml(r.marker)}»: ${r.ok ? 'да' : 'нет'}</li>`),
      `<li>Все пункты рубрики отмечены: ${rubricOk ? 'да' : 'нет'}</li>`,
    ];
    resultsEl.innerHTML = `<ul class="check-list">${rows.join('')}</ul>` +
      (allOk
        ? `<div class="feedback ok">Все условия выполнены.</div>
           <button class="btn primary" type="button" data-action="lab-finish">Завершить лабораторную</button>`
        : `<div class="feedback err">Не все условия выполнены. Вернитесь на вкладку «Моё решение».</div>`);
    return 'handled';
  }

  if (action === 'lab-finish') {
    const stdoutOk = checkStdout(draft.stdout, lab.expectedMarkers || []);
    const reportOk = draft.report.trim().length > 0;
    const rubricOk = (lab.rubric || []).every((_, index) => draft.rubric.includes(index));
    if (!(stdoutOk.every((r) => r.ok) && reportOk && rubricOk)) return 'handled';
    const attempt = {
      id: uid(),
      itemId: item.id,
      kind: 'lab',
      submittedAt: Date.now(),
      method: 'manual+auto',
      report: draft.report,
      stdout: draft.stdout,
    };
    const completion = {
      key: `${ctx.course.courseVersion}:${item.id}`,
      itemId: item.id,
      courseVersion: ctx.course.courseVersion,
      completedAt: Date.now(),
      method: 'manual+auto',
    };
    const { saveAttempt } = await import('../lib/db.js');
    await saveAttempt(attempt, completion);
    return 'rerender';
  }

  return null;
}

export async function labInputDispatch(ctx, event) {
  const item = ctx.currentItem;
  if (!item || item.kind !== 'lab') return;
  const input = event.target;
  const kind = input.dataset.input;
  const draft = getDraft(ctx, item.id);
  if (kind === 'lab-report') {
    draft.report = input.value;
  } else if (kind === 'lab-stdout') {
    draft.stdout = input.value;
  }
  await saveDraft(item.id, JSON.stringify(draft));
  ctx.draftsByItem.set(item.id, { itemId: item.id, content: JSON.stringify(draft), updatedAt: Date.now() });
  const note = document.querySelector('[data-role="save-note"]');
  if (note) note.textContent = 'Черновик сохранён.';
}

export async function labRubricDispatch(ctx, event) {
  const item = ctx.currentItem;
  if (!item || item.kind !== 'lab') return;
  const index = Number(event.target.dataset.rubric);
  const draft = getDraft(ctx, item.id);
  const set = new Set(draft.rubric);
  if (event.target.checked) set.add(index);
  else set.delete(index);
  draft.rubric = [...set];
  await saveDraft(item.id, JSON.stringify(draft));
  ctx.draftsByItem.set(item.id, { itemId: item.id, content: JSON.stringify(draft), updatedAt: Date.now() });
}

