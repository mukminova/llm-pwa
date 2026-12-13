import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, saveAttemptWithCompletion } from './db';

describe('Dexie persistence', () => {
  beforeEach(async () => {
    await Promise.all([
      db.attempts.clear(),
      db.completions.clear(),
      db.drafts.clear(),
      db.notes.clear(),
      db.bookmarks.clear(),
      db.reviews.clear(),
      db.settings.clear(),
    ]);
  });

  it('сохраняет попытку и зачёт в одной транзакции', async () => {
    await saveAttemptWithCompletion(
      { id: 'a1', itemId: '01-01', kind: 'exercise', submittedAt: 1, selected: 0, passed: true },
      { key: '1.0.0:01-01', itemId: '01-01', courseVersion: '1.0.0', completedAt: 1, method: 'auto' },
    );
    expect(await db.attempts.get('a1')).toBeTruthy();
    expect(await db.completions.get('1.0.0:01-01')).toBeTruthy();
  });

  it('хранилища созданы на второй версии схемы', async () => {
    expect(db.verno).toBe(2);
    expect(db.tables.map((table) => table.name)).toEqual(
      expect.arrayContaining(['attempts', 'completions', 'drafts', 'notes', 'bookmarks', 'reviews', 'settings']),
    );
  });

  it('сохраняет пропуск диагностики', async () => {
    await db.settings.put({ key: 'diagnostics', value: { skipped: true, submittedAt: 1 }, updatedAt: 1 });
    const row = await db.settings.get('diagnostics');
    expect(row?.value).toEqual({ skipped: true, submittedAt: 1 });
  });
});

