import { z } from 'zod';
import { db, type BookmarkRow, type NoteRow } from './db';
import type { Attempt, Completion, Draft, Review, Setting } from './domain/types';

export const exportSchema = z.object({
  schemaVersion: z.literal(2),
  courseVersion: z.string(),
  exportedAt: z.string(),
  data: z.object({
    attempts: z.array(z.object({ id: z.string(), itemId: z.string(), kind: z.string(), submittedAt: z.number() }).passthrough()),
    completions: z.array(z.object({ key: z.string(), itemId: z.string(), courseVersion: z.string(), completedAt: z.number(), method: z.string() })),
    drafts: z.array(z.object({ itemId: z.string(), content: z.string(), updatedAt: z.number() })),
    notes: z.array(z.object({ itemId: z.string(), content: z.string(), updatedAt: z.number() })),
    bookmarks: z.array(z.object({ itemId: z.string(), bookmarkedAt: z.number() })),
    reviews: z.array(z.object({ key: z.string(), itemId: z.string(), questionIndex: z.number(), consecutive: z.number(), intervalDays: z.number(), nextDueAt: z.number(), lastCorrect: z.boolean(), updatedAt: z.number() })),
    settings: z.array(z.object({ key: z.string(), value: z.unknown(), updatedAt: z.number() })),
  }),
});

export type ExportPayload = z.infer<typeof exportSchema>;

export async function buildExport(courseVersion: string): Promise<ExportPayload> {
  return {
    schemaVersion: 2,
    courseVersion,
    exportedAt: new Date().toISOString(),
    data: {
      attempts: await db.attempts.toArray(),
      completions: await db.completions.toArray(),
      drafts: await db.drafts.toArray(),
      notes: await db.notes.toArray(),
      bookmarks: await db.bookmarks.toArray(),
      reviews: await db.reviews.toArray(),
      settings: await db.settings.toArray(),
    },
  };
}

export function parseExport(text: string): { ok: true; value: ExportPayload } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Битый JSON: не удалось разобрать файл.' };
  }
  const result = exportSchema.safeParse(parsed);
  if (!result.success) {
    return { ok: false, error: `Неверная схема экспорта: ${result.error.issues[0]?.message ?? 'неизвестная ошибка'}` };
  }
  return { ok: true, value: result.data };
}

export async function applyExport(payload: ExportPayload): Promise<void> {
  const { data } = payload;
  await db.transaction('rw', [db.attempts, db.completions, db.drafts, db.notes, db.bookmarks, db.reviews, db.settings], async () => {
    await Promise.all([
      db.attempts.clear(), db.completions.clear(), db.drafts.clear(), db.notes.clear(),
      db.bookmarks.clear(), db.reviews.clear(), db.settings.clear(),
    ]);
    await Promise.all([
      db.attempts.bulkPut(data.attempts as Attempt[]),
      db.completions.bulkPut(data.completions as Completion[]),
      db.drafts.bulkPut(data.drafts as Draft[]),
      db.notes.bulkPut(data.notes as NoteRow[]),
      db.bookmarks.bulkPut(data.bookmarks as BookmarkRow[]),
      db.reviews.bulkPut(data.reviews as Review[]),
      db.settings.bulkPut(data.settings as Setting[]),
    ]);
  });
}

