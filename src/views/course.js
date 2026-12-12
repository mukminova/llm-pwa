import { moduleArt, introArt } from '../lib/art.js';
import { itemState, moduleProgress, courseProgress, publishedCount, findNextIncomplete } from '../lib/progress.js';
import { statusBadge, moduleMeta, progressBar } from '../components.js';
import { escapeHtml, formatHours, formatWeeks } from '../lib/utils.js';

function introCards() {
  const cards = [
    {
      kind: 'about',
      title: 'О курсе',
      subtitle: 'Зачем нужен путь от основ ML до эксплуатации LLM-системы',
      href: '/about',
      status: '<span class="status new"><span>Доступно</span></span>',
    },
    {
      kind: 'test',
      title: 'Входной тест',
      subtitle: '12 вопросов: Python, математика, ML и системная инженерия',
      href: null,
      status: '<span class="status new"><span>В подготовке</span></span>',
    },
    {
      kind: 'practice',
      title: 'Как устроена практика',
      subtitle: 'Уроки, лабораторные, проверки и правила зачёта',
      href: null,
      status: '<span class="status new"><span>В подготовке</span></span>',
    },
  ];
  return cards.map((card) => {
    const art = introArt(card.kind);
    const inner = `
      <div class="card-art">${art}</div>
      <h3 class="card-title">${escapeHtml(card.title)}</h3>
      <p class="card-subtitle">${escapeHtml(card.subtitle)}</p>
      <div class="card-foot"><div class="card-status">${card.status}</div></div>`;
    if (card.href) {
      return `<a class="card" href="${escapeHtml(card.href)}">${inner}</a>`;
    }
    return `<div class="card" aria-disabled="true">${inner}</div>`;
  }).join('');
}

function moduleCard(module, ctx) {
  if (!module.published) {
    const plan = module.items.slice(0, 3).map((item) => item.title).join(' · ');
    return `<div class="card">
      <div class="card-art">${moduleArt(module.number)}</div>
      <h3 class="card-title">${escapeHtml(module.title)}</h3>
      <p class="card-subtitle">${escapeHtml(module.subtitle)}</p>
      ${moduleMeta(module)}
      <p class="card-subtitle">План: ${escapeHtml(plan)}</p>
      <div class="card-foot"><div class="card-status">
        <span class="status new"><span>В подготовке</span></span>
      </div></div>
    </div>`;
  }

  const required = module.items.filter((item) => item.required);
  const done = required.filter((item) => ctx.completedIds.has(item.id)).length;
  const total = required.length;
  const progress = moduleProgress(module, ctx.completedIds);
  const anyActive = required.some((item) => {
    const state = itemState(
      item,
      ctx.completionByItem.get(item.id),
      ctx.attemptsByItem.get(item.id) || [],
      ctx.draftsByItem.get(item.id),
    );
    return state !== 'not-started';
  });
  const state = done === total ? 'done' : 'in-progress';
  if (!anyActive) {
    return `<a class="card" href="/modules/${module.id}">
      <div class="card-art">${moduleArt(module.number)}</div>
      <h3 class="card-title">${escapeHtml(module.title)}</h3>
      <p class="card-subtitle">${escapeHtml(module.subtitle)}</p>
      ${moduleMeta(module)}
      <div class="card-foot">
        <div class="card-status">${statusBadge('new', 0, total)}</div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:0%"></div></div>
      </div>
    </a>`;
  }
    return `<a class="card" href="/modules/${module.id}">
    <div class="card-art">${moduleArt(module.number)}</div>
    <h3 class="card-title">${escapeHtml(module.title)}</h3>
    <p class="card-subtitle">${escapeHtml(module.subtitle)}</p>
    ${moduleMeta(module)}
    <div class="card-foot">
      <div class="card-status">${statusBadge(state, done, total)}</div>
      <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${progress.percent}%"></div></div>
    </div>
  </a>`;
}

export function renderCourse(ctx) {
  const total = courseProgress(ctx.course, ctx.completedIds);
  const published = publishedCount(ctx.course);
  const next = findNextIncomplete(ctx.course, ctx.completedIds);

  let action;
  if (!next) {
    action = `<button class="primary-btn" type="button" disabled>Опубликованное пройдено</button>`;
  } else if (total.done === 0) {
    action = `<a class="primary-btn" href="/modules/${next.moduleId}/items/${next.id}">Начать</a>`;
  } else {
    action = `<a class="primary-btn" href="/modules/${next.moduleId}/items/${next.id}">Продолжить · ${escapeHtml(next.title)}</a>`;
  }

  return `
    <div class="catalog-head wrap">
      <h1>Программа курса</h1>
      <div class="catalog-summary">
        <span>Пройдено ${total.done} из ${total.total} · ${total.percent} %</span>
        ${progressBar(total.done, total.total, 'Общий прогресс курса')}
        ${action}
      </div>
      <p class="catalog-note">Опубликовано ${published} из ${ctx.course.modules.length} модулей</p>
    </div>
    <div class="cards-grid wrap">
      ${introCards()}
      ${ctx.course.modules.map((module) => moduleCard(module, ctx)).join('')}
    </div>`;
}

