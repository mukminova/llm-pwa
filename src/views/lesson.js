import { renderMarkdown } from '../lib/markdown.js';
import { breadcrumb } from '../components.js';
import { escapeHtml } from '../lib/utils.js';

function exercisePassed(ctx, itemId) {
  const attempts = ctx.attemptsByItem.get(itemId) || [];
  return attempts.some((attempt) => attempt.kind === 'exercise' && attempt.passed);
}

function exerciseHtml(lesson, ctx) {
  const exercise = lesson.exercise;
  const attempts = ctx.attemptsByItem.get(lesson.id) || [];
  const last = attempts.filter((a) => a.kind === 'exercise').slice(-1)[0];
  const passed = exercisePassed(ctx, lesson.id);
  const disabled = passed ? ' disabled' : '';

  const options = exercise.options.map((option, index) => {
    const text = typeof option === 'string' ? option : option.text;
    let cls = 'option';
    if (last) {
      if (index === exercise.correctIndex && last.passed) cls += ' correct';
      else if (index === last.selected && !last.passed) cls += ' wrong';
    }
    const checked = last && last.selected === index ? ' checked' : '';
    return `<label class="${cls}"><input type="radio" name="exercise" value="${index}"${disabled}${checked}>
      <span>${escapeHtml(text)}</span></label>`;
  }).join('');

  let feedback = '';
  if (last) {
    if (last.passed) {
      feedback = `<div class="feedback ok">Верно. Упражнение засчитано.</div>
        <div class="walkthrough"><h4>Разбор</h4>${renderMarkdown(exercise.walkthrough || '')}</div>`;
    } else {
      feedback = `<div class="feedback err">Пока неверно.</div>
        <div class="feedback hint">Подсказка: ${escapeHtml(exercise.hint || '')}</div>`;
    }
  }

  return `<section class="exercise" data-exercise="1">
    <div class="exercise-label">Упражнение</div>
    <p>${escapeHtml(exercise.prompt)}</p>
    ${exercise.code ? `<figure class="codeblock"><pre><code>${escapeHtml(exercise.code)}</code></pre></figure>` : ''}
    <form data-action="submit-exercise">${options}
      <button class="btn primary" type="submit"${disabled ? ' disabled' : ''}>Проверить</button>
    </form>
    ${feedback}
  </section>`;
}

function questionsHtml(lesson, ctx) {
  return (lesson.questions || []).map((question, qIndex) => {
    const attempts = ctx.attemptsByItem.get(lesson.id) || [];
    const qAttempts = attempts.filter((a) => a.kind === 'review' && a.questionIndex === qIndex);
    const last = qAttempts.slice(-1)[0];
    const options = question.options.map((option, index) => {
      const text = typeof option === 'string' ? option : option.text;
      let cls = 'option';
      if (last) {
        if (index === question.correctIndex) cls += ' correct';
        else if (index === last.selected) cls += ' wrong';
      }
      const checked = last && last.selected === index ? ' checked' : '';
      const disabled = last ? ' disabled' : '';
      return `<label class="${cls}"><input type="radio" name="q${qIndex}" value="${index}"${disabled}${checked}>
        <span>${escapeHtml(text)}</span></label>`;
    }).join('');
    let feedback = '';
    if (last) {
      feedback = last.passed
        ? `<div class="feedback ok">Верно.</div>`
        : `<div class="feedback err">Неверно. Правильный ответ выделен зелёным.</div>`;
    }
    return `<section class="question-block">
      <div class="question-label">Вопрос ${qIndex + 1}</div>
      <p>${escapeHtml(question.prompt)}</p>
      <form data-action="submit-review" data-q="${qIndex}">${options}
        <button class="btn" type="submit"${last ? ' disabled' : ''}>Проверить</button>
      </form>
      ${feedback}
    </section>`;
  }).join('');
}

function tocHtml(markdown) {
  const headings = [];
  for (const line of markdown.split('\n')) {
    const match = line.match(/^##\s+(.*)$/);
    if (match) headings.push(match[1].replace(/[*`]/g, '').trim());
  }
  if (!headings.length) return '';
  return `<details class="lesson-toc"><summary>Оглавление</summary><ol>
    ${headings.map((h, i) => `<li><a href="#sec-${i}">${escapeHtml(h)}</a></li>`).join('')}
  </ol></details>`;
}

export function renderLesson(ctx, item, lesson, markdown) {
  const passed = exercisePassed(ctx, item.id);
  const completed = ctx.completedIds.has(item.id);
  const module = ctx.course.modules.find((m) => m.id === item.moduleId);
  const nextItem = module.items[module.items.indexOf(item) + 1] || null;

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

  const body = `
    ${lesson.result ? `<div class="lesson-result">${renderMarkdown(`**Проверяемый результат.** ${lesson.result}`)}</div>` : ''}
    <div class="markdown">${renderMarkdown(markdown)}</div>
    ${exerciseHtml(lesson, ctx)}
    ${questionsHtml(lesson, ctx)}`;

  const actions = `
    <div class="lesson-actions">
      <a class="btn" href="#/modules/${module.id}">Назад</a>
      <button class="btn primary" type="button" data-action="finish-lesson" data-item="${item.id}"${passed && !completed ? '' : ' disabled'}>
        ${completed ? 'Урок пройден' : 'Завершить урок'}
      </button>
      ${nextItem ? `<a class="btn" href="#/modules/${module.id}/items/${nextItem.id}">Далее</a>` : ''}
    </div>`;

  return `<div class="item-page">
    ${head}
    <div class="lesson-layout">
      <div class="lesson-body">${body}${actions}</div>
      <aside>${tocHtml(markdown)}</aside>
    </div>
  </div>`;
}

