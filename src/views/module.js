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
    <a class="item-row${isCurrent ? ' current' : ''}" href="#/modules/${item.moduleId}/items/${item.id}">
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

export function renderModule(ctx, moduleId) {
  const module = ctx.course.modules.find((m) => m.id === moduleId);
  if (!module) {
    return `<div class="panel"><h1>Модуль не найден</h1><p><a href="#/course">Вернуться к каталогу</a></p></div>`;
  }
  if (!module.published) {
    return `<div class="module-page"><div class="module-head">
      <div class="crumbline"><a href="#/course">Курс</a></div>
      <h1 class="module-title">${escapeHtml(module.title)}</h1>
      ${moduleMeta(module)}
      <div class="notice">Модуль в подготовке. Материалы появятся на следующем этапе.</div>
      <p><a href="#/course">Вернуться к каталогу</a></p>
    </div></div>`;
  }

  const progress = moduleProgress(module, ctx.completedIds);
  const required = module.items.filter((item) => item.required);
  const firstNotDone = required.find((item) => !ctx.completedIds.has(item.id));

  return `<div class="module-page">
    <div class="module-head">
      <div class="crumbline"><a href="#/course">Курс</a></div>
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
  </div>`;
}

