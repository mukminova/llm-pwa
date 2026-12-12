import { itemState, moduleProgress } from '../lib/progress.js';
import { statusIcon, chevron, progressBar, moduleMeta } from '../components.js';
import { escapeHtml } from '../lib/utils.js';

const STATE_LABEL = {
  done: 'Выполнено',
  'in-progress': 'В работе',
  'not-started': 'Не начато',
};

function itemRow(item, index, ctx, isCurrent) {
  const completion = ctx.completionByItem.get(item.id);
  const attempts = ctx.attemptsByItem.get(item.id) || [];
  const draft = ctx.draftsByItem.get(item.id);
  const state = itemState(item, completion, attempts, draft);
  const kindLabel = item.kind === 'lesson' ? 'Урок' : item.kind === 'lab' ? 'Лабораторная' : 'Тест';
  return `<li>
    <a class="item-row${isCurrent ? ' current' : ''}" href="/modules/${item.moduleId}/items/${item.id}">
      <span class="item-num">${index + 1}</span>
      <span class="item-name">
        <span>${escapeHtml(item.title)}</span>
        <span class="sr-only"> (${escapeHtml(kindLabel)})</span>
      </span>
      <span class="item-status">
        ${statusIcon(state)}
        <span>${escapeHtml(STATE_LABEL[state])}</span>
      </span>
      <span class="item-chevron">${chevron()}</span>
    </a>
  </li>`;
}

function glossaryHtml(glossary) {
  if (!Array.isArray(glossary) || !glossary.length) return '';
  return `<section class="module-section">
    <h2>Словарь</h2>
    <dl class="glossary">
      ${glossary.map((entry) => `<dt>${escapeHtml(entry.term)}</dt><dd>${escapeHtml(entry.definition)}</dd>`).join('')}
    </dl>
  </section>`;
}

function sourcesHtml(sources) {
  if (!Array.isArray(sources) || !sources.length) return '';
  return `<section class="module-section">
    <h2>Первоисточники</h2>
    <ul class="sources">
      ${sources.map((source) => `<li>
        <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a>
        <span class="muted">— ${escapeHtml(source.section)}: ${escapeHtml(source.note)}</span>
      </li>`).join('')}
    </ul>
  </section>`;
}

function commandsHtml(commands) {
  if (!commands) return '';
  const rows = [];
  if (commands.macos) rows.push(`<p>macOS:</p><pre class="cmd"><code>${escapeHtml(commands.macos)}</code></pre>`);
  if (commands.linux) rows.push(`<p>Linux:</p><pre class="cmd"><code>${escapeHtml(commands.linux)}</code></pre>`);
  if (!rows.length) return '';
  return `<section class="module-section">
    <h2>Команды запуска</h2>
    ${rows.join('')}
  </section>`;
}

function limitsHtml(resourceLimits) {
  if (!resourceLimits) return '';
  return `<section class="module-section">
    <h2>Ограничения по ресурсам</h2>
    <p>${escapeHtml(resourceLimits)}</p>
  </section>`;
}

export async function renderModule(ctx, moduleId) {
  const module = ctx.course.modules.find((m) => m.id === moduleId);
  if (!module) {
    return `<div class="panel"><h1>Модуль не найден</h1><p><a href="/course">Вернуться к каталогу</a></p></div>`;
  }
  if (!module.published) {
    return `<div class="module-page"><div class="module-head">
      <div class="crumbline"><a href="/course">Курс</a></div>
      <h1 class="module-title">${escapeHtml(module.title)}</h1>
      ${moduleMeta(module)}
      <div class="notice">Модуль в подготовке. Материалы появятся на следующем этапе.</div>
      <p><a href="/course">Вернуться к каталогу</a></p>
    </div></div>`;
  }

  const progress = moduleProgress(module, ctx.completedIds);
  const required = module.items.filter((item) => item.required);
  const firstNotDone = required.find((item) => !ctx.completedIds.has(item.id));

  let meta = null;
  try {
    const text = await ctx.loadText(`/content/modules/${module.id}/module.json`);
    meta = JSON.parse(text);
  } catch {
    meta = null;
  }

  return `<div class="module-page">
    <div class="module-head">
      <div class="crumbline"><a href="/course">Курс</a></div>
      <h1 class="module-title">${escapeHtml(module.title)}</h1>
      ${moduleMeta(module)}
      <div class="module-progress">
        <span>${progress.done} из ${progress.total} · ${progress.percent} %</span>
        ${progressBar(progress.done, progress.total, `Прогресс модуля ${module.id}`)}
      </div>
    </div>
    <ul class="items-list">
      ${module.items.map((item, index) => {
        const isCurrent = firstNotDone ? item.id === firstNotDone.id : false;
        return itemRow(item, index, ctx, isCurrent);
      }).join('')}
    </ul>
    ${meta ? `<div class="module-extra">
      ${glossaryHtml(meta.glossary)}
      ${sourcesHtml(meta.sources)}
      ${commandsHtml(meta.commands)}
      ${limitsHtml(meta.resourceLimits)}
    </div>` : ''}
  </div>`;
}

