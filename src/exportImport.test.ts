import { describe, expect, it } from 'vitest';
import { parseExport } from './exportImport';

function validPayload() {
  return {
    schemaVersion: 2,
    courseVersion: '1.0.0',
    exportedAt: '2026-01-01T00:00:00.000Z',
    data: {
      attempts: [],
      completions: [],
      drafts: [],
      notes: [],
      bookmarks: [],
      reviews: [],
      settings: [],
    },
  };
}

describe('parseExport', () => {
  it('принимает валидный экспорт schemaVersion 2', () => {
    const result = parseExport(JSON.stringify(validPayload()));
    expect(result.ok).toBe(true);
  });

  it('отклоняет schemaVersion 99', () => {
    const payload = { ...validPayload(), schemaVersion: 99 };
    const result = parseExport(JSON.stringify(payload));
    expect(result.ok).toBe(false);
  });

  it('отклоняет битый JSON', () => {
    expect(parseExport('{').ok).toBe(false);
  });

  it('отклоняет неправильную форму данных', () => {
    const payload = { schemaVersion: 2, courseVersion: '1.0.0', exportedAt: 'x', data: { attempts: 5 } };
    expect(parseExport(JSON.stringify(payload)).ok).toBe(false);
  });
});

