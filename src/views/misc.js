import { courseProgress, publishedCount, itemState } from '../lib/progress.js';
import { statusIcon, progressBar } from '../components.js';
import { escapeHtml } from '../lib/utils.js';

export function renderAbout() {
  return `<div class="panel">
    <h1>О курсе</h1>
    <p>«LLM-инженер» — персональный маршрут от основ Python, математики и машинного
    обучения до разработки, оценки и эксплуатации LLM-системы. Курс рассчитан на
    backend-разработчика на JVM: Python и NumPy вводятся последовательно, а знакомые
    темы — SQL, очереди, метрики, развёртывание — используются как мостики к новому.</p>
    <p>Основной маршрут — 20 модулей по 16 часов, 320 часов за 40 учебных недель при
    8 ч/нед. Каждый модуль содержит три урока с упражнениями, лабораторную и итоговый
    тест: пять обязательных элементов.</p>
    <p>Сквозной проект — «Ассистент по документации» вымышленного сервиса обработки
    событий: версии API, XML-примеры, ADR, миграции, повторная доставка и инциденты.
    Приложение работает локально, без регистрации и платного API.</p>
    <p><a href="#/course">Вернуться к каталогу</a></p>
  </div>`;
}

export function renderPractice(ctx) {
  const modules = ctx.course.modules.filter((m) => m.published);
  const rows = modules.flatMap((module) => module.items.map((item) => {
    const completion = ctx.completionByItem.get(item.id);
    const attempts = ctx.attemptsByItem.get(item.id) || [];
    const draft = ctx.draftsByItem.get(item.id);
    const state = itemState(item, completion, attempts, draft);
    const label = item.kind === 'lesson' ? 'Урок' : item.kind === 'lab' ? 'Лабораторная' : 'Тест';
    return `<li>
      <a href="#/modules/${module.id}/items/${item.id}">
        <span>${statusIcon(state)}</span>
        <span>${escapeHtml(item.title)} <span class="muted">(${label})</span></span>
      </a>
    </li>`;
  })).join('');

  return `<div class="panel">
    <h1>Практика</h1>
    <p>Задачи опубликованных модулей. Фильтры по модулю, типу, статусу и доступности
    без сети появятся на этапе 2.</p>
    ${rows ? `<ul class="check-list">${rows}</ul>` : `<p class="empty-state">Пока нет опубликованных задач.</p>`}
  </div>`;
}

export function renderProgress(ctx) {
  const total = courseProgress(ctx.course, ctx.completedIds);
  const published = publishedCount(ctx.course);
  const completedModules = ctx.course.modules.filter((m) =>
    m.published && m.items.every((item) => ctx.completedIds.has(item.id))).length;
  const labsDone = ctx.course.modules.flatMap((m) => m.items)
    .filter((item) => item.kind === 'lab' && ctx.completedIds.has(item.id)).length;
  const testsDone = ctx.course.modules.flatMap((m) => m.items)
    .filter((item) => item.kind === 'test' && ctx.completedIds.has(item.id)).length;

  return `<div class="panel">
    <h1>Прогресс</h1>
    <p>Пройдено ${total.done} из ${total.total} обязательных элементов · ${total.percent} %</p>
    ${progressBar(total.done, total.total, 'Общий прогресс курса')}
    <ul class="check-list">
      <li>Завершённые модули: ${completedModules} из ${published} опубликованных</li>
      <li>Лабораторные: ${labsDone} из 20</li>
      <li>Итоговые тесты: ${testsDone} из 20</li>
      <li>Опубликовано модулей: ${published} из ${ctx.course.modules.length}</li>
    </ul>
    <p class="muted">Темы с ошибками и интервальное повторение появятся на этапе 2.</p>
  </div>`;
}

export function renderSettings(ctx) {
  return `<div class="panel">
    <h1>Настройки</h1>
    <ul class="check-list">
      <li>Версия курса: ${escapeHtml(ctx.course.courseVersion)}</li>
      <li>Версия схемы контента: ${ctx.course.schemaVersion}</li>
      <li>Опубликовано модулей: ${publishedCount(ctx.course)} из ${ctx.course.modules.length}</li>
      <li>Хранилище: IndexedDB в этом браузере</li>
    </ul>
    <div class="notice">Очистка данных браузера может удалить результаты. Экспорт и
    импорт файлом для переноса на другое устройство появятся на этапе 3.</div>
    <p>Расписание, доступные офлайн-модули и размер загрузки появятся на этапе 2.</p>
  </div>`;
}

export function renderNotFound() {
  return `<div class="panel">
    <h1>Страница не найдена</h1>
    <p>Такого адреса нет в приложении.</p>
    <p><a href="#/course">Вернуться к каталогу</a></p>
  </div>`;
}

