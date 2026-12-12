import { escapeHtml, formatHours, formatWeeks } from './lib/utils.js';

export function statusIcon(state) {
  if (state === 'done') {
    return `<svg class="status-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="9" fill="none" stroke="#2F7D4F" stroke-width="2"/>
      <path d="M6 10.2 L8.8 13 L14 7.4" fill="none" stroke="#2F7D4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (state === 'in-progress') {
    return `<svg class="status-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M17 10 A7 7 0 1 1 10 3" fill="none" stroke="#2D56C6" stroke-width="2" stroke-linecap="round"/>
      <path d="M17 5 v-3 h-3" fill="none" stroke="#2D56C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  return `<svg class="status-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <circle cx="10" cy="10" r="8" fill="none" stroke="#8C8C8C" stroke-width="2"/>
  </svg>`;
}

export function chevron() {
  return `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M7.5 4.5 L13 10 L7.5 15.5" fill="none" stroke="#6B6B6B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function progressBar(value, max, label) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return `<div class="progress">
    <div class="progress-track" role="progressbar" aria-label="${escapeHtml(label)}"
      aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${max}">
      <div class="progress-fill" style="width:${pct}%"></div>
    </div>
  </div>`;
}

export function moduleMeta(module) {
  return `<span class="card-meta">
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <rect x="2.5" y="4" width="15" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <path d="M2.5 8.5 H17.5 M6 2.5 V5.5 M14 2.5 V5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
    ${escapeHtml(formatWeeks(module.weeks))}
    <span aria-hidden="true">·</span>
    ${escapeHtml(formatHours(module.minutes))}
  </span>`;
}

export function statusLabel(state, done, total) {
  if (state === 'done') return 'Пройден';
  if (state === 'in-progress') return `В процессе · ${done} из ${total}`;
  return 'Не начат';
}

export function statusBadge(state, done, total) {
  const css = state === 'done' ? 'done' : state === 'in-progress' ? 'active' : 'new';
  return `<span class="status ${css}">${statusIcon(state)}<span>${escapeHtml(statusLabel(state, done, total))}</span></span>`;
}

export function breadcrumb(parts) {
  return parts.map((part, index) => {
    if (index === parts.length - 1) return `<span>${escapeHtml(part.label)}</span>`;
    return `<a href="${escapeHtml(part.href)}">${escapeHtml(part.label)}</a>`;
  }).join(' <span aria-hidden="true">/</span> ');
}

