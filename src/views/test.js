import { breadcrumb } from '../components.js';
import { escapeHtml } from '../lib/utils.js';

const retryMode = new Set();

export function beginRetry(itemId) {
  retryMode.add(itemId);
}

export function endRetry(itemId) {
  retryMode.delete(itemId);
}

function scoreLine(correct, total, threshold) {
  const pct = Math.round((correct / total) * 100);
  const passed = correct / total >= threshold;
  return `${correct} из ${total} · ${pct} % · ${passed ? 'зачёт' : 'не зачтено'}`;
}

function formHtml(test) {
  const questions = test.questions.map((question, qIndex) => {
    const options = question.options.map((option, index) => `
      <label class="option"><input type="radio" name="q${qIndex}" value="${index}">
        <span>${escapeHtml(option.text)}</span></label>`).join('');
    return `<section class="question-block">
      <div class="question-label">Вопрос ${qIndex + 1} из ${test.questions.length}</div>
      <p>${escapeHtml(question.prompt)}</p>
      ${options}
    </section>`;
  }).join('');
  return `<form data-action="submit-test">${questions}
    <button class="btn primary" type="submit">Завершить тест</button>
  </form>`;
}

function resultHtml(test, last, best, threshold) {
  const questions = test.questions.map((question, qIndex) => {
    const selected = last.answers[qIndex];
    const isCorrect = selected === question.correctIndex;
    const options = question.options.map((option, index) => {
      let cls = 'option';
      if (index === question.correctIndex) cls += ' correct';
      else if (index === selected && !isCorrect) cls += ' wrong';
      return `<div class="${cls}"><div><strong>${escapeHtml(option.text)}</strong></div>
        <div class="muted">${escapeHtml(option.explanation || '')}</div></div>`;
    }).join('');
    return `<section class="question-block">
      <div class="question-label">Вопрос ${qIndex + 1} · ${isCorrect ? 'верно' : 'неверно'}</div>
      <p>${escapeHtml(question.prompt)}</p>
      ${options}
    </section>`;
  }).join('');

  const passed = last.passed;
  return `<div class="feedback ${passed ? 'ok' : 'err'}">${scoreLine(last.correct, last.total, threshold)}</div>
    ${questions}
    <p class="muted">Лучшая оценка: ${scoreLine(best.correct, best.total, threshold)}</p>
    <button class="btn" type="button" data-action="retry-test">Повторить тест</button>`;
}

export function renderTest(ctx, item, test) {
  const module = ctx.course.modules.find((m) => m.id === item.moduleId);
  const attempts = (ctx.attemptsByItem.get(item.id) || []).filter((a) => a.kind === 'test');
  const last = attempts.slice(-1)[0] || null;
  const best = attempts.reduce((acc, a) => (!acc || a.correct / a.total > acc.correct / acc.total ? a : acc), null);
  const threshold = test.passThreshold ?? 0.8;
  const showForm = attempts.length === 0 || retryMode.has(item.id);

  return `<div class="item-page">
    <div class="item-head">
      <p class="breadcrumb">${breadcrumb([
        { label: 'Курс', href: '#/course' },
        { label: module.title, href: `#/modules/${module.id}` },
        { label: item.title, href: `#/modules/${module.id}/items/${item.id}` },
      ])}</p>
      <h1>${escapeHtml(item.title)}</h1>
      <p class="item-time">${item.minutes} минут · зачёт от 80 % без округления</p>
    </div>
    <div class="panel">
      ${showForm ? formHtml(test) : resultHtml(test, last, best, threshold)}
    </div>
  </div>`;
}

