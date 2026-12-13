import { describe, expect, it } from 'vitest';
import { completionsForVersion, courseProgress, findNextIncomplete, itemState, testPassed } from './progress';
import { endDate, remainingWeeks, totalWeeks } from './schedule';
import { updateReview } from './reviews';
import { renderMarkdown } from './markdown';
import type { Course, ModuleManifest } from './types';

function module(id: string): ModuleManifest {
  return {
    id,
    number: Number(id),
    weeks: [1, 2],
    title: `M${id}`,
    subtitle: 's',
    minutes: 960,
    published: true,
    prerequisites: [],
    items: ['01', '02', '03', '04', '05'].map((suffix) => ({
      id: `${id}-${suffix}`,
      kind: suffix === '04' ? 'lab' : suffix === '05' ? 'test' : 'lesson',
      required: true,
      minutes: suffix === '04' ? 480 : 120,
      title: `T${suffix}`,
      contentPath: null,
      moduleId: id,
      moduleTitle: `M${id}`,
    })),
  };
}

function course(count: number): Course {
  return {
    schemaVersion: 1,
    courseVersion: '1.0.0',
    title: 'LLM',
    totalMinutes: 19200,
    modules: Array.from({ length: count }, (_, index) => module(String(index + 1).padStart(2, '0'))),
  };
}

describe('progress', () => {
  it('считает 0/4/5/25/99/100 процентов', () => {
    const c = course(20);
    expect(courseProgress(c, new Set()).percent).toBe(0);
    expect(courseProgress(c, new Set(['01-01', '01-02', '01-03', '01-04'])).percent).toBe(4);
    expect(courseProgress(c, new Set(['01-01', '01-02', '01-03', '01-04', '01-05'])).percent).toBe(5);
    const firstFive = c.modules.slice(0, 5).flatMap((m) => m.items.map((i) => i.id));
    expect(courseProgress(c, new Set(firstFive)).percent).toBe(25);
    const all = c.modules.flatMap((m) => m.items.map((i) => i.id));
    expect(courseProgress(c, new Set(all.filter((id) => id !== '20-05'))).percent).toBe(99);
    expect(courseProgress(c, new Set(all)).percent).toBe(100);
  });

  it('порог теста 80 % без округления', () => {
    expect(testPassed(4, 5)).toBe(true);
    expect(testPassed(3, 5)).toBe(false);
    expect(testPassed(4, 6)).toBe(false);
    expect(testPassed(5, 6)).toBe(true);
  });

  it('состояние элемента', () => {
    expect(itemState(undefined, [], undefined)).toBe('not-started');
    expect(itemState(undefined, [{ id: 'a', itemId: 'x', kind: 'open', submittedAt: 1 }], undefined)).toBe('in-progress');
    expect(itemState({ key: '1:x', itemId: 'x', courseVersion: '1', completedAt: 1, method: 'auto' }, [], undefined)).toBe('done');
  });

  it('находит следующий незачтённый элемент', () => {
    const c = course(2);
    expect(findNextIncomplete(c, new Set(['01-01']))?.id).toBe('01-02');
  });

  it('фильтрует зачёты по версии курса', () => {
    const completions = [
      { key: '1.0.0:01-01', itemId: '01-01', courseVersion: '1.0.0', completedAt: 1, method: 'auto' },
      { key: '2.0.0:01-01', itemId: '01-01', courseVersion: '2.0.0', completedAt: 1, method: 'auto' },
    ];
    expect(completionsForVersion(completions, '1.0.0')).toHaveLength(1);
    expect(completionsForVersion(completions, '2.0.0')[0].itemId).toBe('01-01');
  });
});

describe('schedule', () => {
  it('считает недели при 8/5/10 ч', () => {
    expect(totalWeeks(8)).toBe(40);
    expect(totalWeeks(5)).toBe(64);
    expect(totalWeeks(10)).toBe(32);
  });

  it('пересчитывает оставшиеся недели', () => {
    expect(remainingWeeks(0, 5)).toBe(64);
    expect(remainingWeeks(1, 8)).toBe(38);
  });

  it('финиш попадает на выбранный день недели', () => {
    expect(endDate('2026-01-05', 0, 8, [1])?.getDay()).toBe(1);
  });

  it('без выбранных дней финиш считается по календарным неделям', () => {
    const weeks = totalWeeks(8) as number;
    const expected = new Date('2026-01-05T00:00:00').getTime() + (weeks - 1) * 7 * 24 * 60 * 60 * 1000;
    expect(endDate('2026-01-05', 0, 8, [])?.getTime()).toBe(expected);
  });

  it('увеличение темпа сдвигает финиш раньше', () => {
    const slow = endDate('2026-01-05', 0, 8, [1]) as Date;
    const fast = endDate('2026-01-05', 0, 16, [1]) as Date;
    expect(fast.getTime()).toBeLessThan(slow.getTime());
  });

  it('пройденные модули сдвигают финиш раньше', () => {
    const none = endDate('2026-01-05', 0, 8, [1]) as Date;
    const five = endDate('2026-01-05', 5, 8, [1]) as Date;
    expect(five.getTime()).toBeLessThan(none.getTime());
  });
});

describe('reviews', () => {
  it('интервалы 1, 3, 7 и сброс', () => {
    const r1 = updateReview(null, true, 0);
    expect(r1.intervalDays).toBe(1);
    const r2 = updateReview(r1, true, 1);
    expect(r2.intervalDays).toBe(3);
    const r3 = updateReview(r2, true, 2);
    expect(r3.intervalDays).toBe(7);
    const wrong = updateReview(r3, false, 3);
    expect(wrong.intervalDays).toBe(1);
    expect(wrong.consecutive).toBe(0);
  });
});

describe('markdown', () => {
  it('экранирует HTML и рендерит заголовки и списки', () => {
    const html = renderMarkdown('# Заголовок\n- один\n- два\n<script>alert(1)</script>');
    expect(html).toContain('<h1 id="sec-0">Заголовок</h1>');
    expect(html).toContain('<li>один</li>');
    expect(html).toContain('<li>два</li>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('рендерит KaTeX-формулы', () => {
    const html = renderMarkdown('Формула $\\frac{a}{b}$ и $\\|v\\|_2$');
    expect(html).toContain('katex');
    expect(html).toContain('frac');
  });
});

