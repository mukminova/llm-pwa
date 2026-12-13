import Dexie, { type Table } from 'dexie';
import type { Attempt, Completion, Draft, Review, Setting } from './domain/types';

export interface NoteRow {
  itemId: string;
  content: string;
  updatedAt: number;
}

export interface BookmarkRow {
  itemId: string;
  bookmarkedAt: number;
}

class LLMPwaDB extends Dexie {
  attempts!: Table<Attempt, string>;
  completions!: Table<Completion, string>;
  drafts!: Table<Draft, string>;
  notes!: Table<NoteRow, string>;
  bookmarks!: Table<BookmarkRow, string>;
  reviews!: Table<Review, string>;
  settings!: Table<Setting, string>;

  constructor() {
    super('llm-pwa');
    this.version(2).stores({
      attempts: 'id, itemId',
      completions: 'key, itemId',
      drafts: 'itemId',
      notes: 'itemId',
      bookmarks: 'itemId',
      reviews: 'key',
      settings: 'key',
    });
  }
}

export const db = new LLMPwaDB();

export async function saveAttemptWithCompletion(attempt: Attempt, completion: Completion | null): Promise<void> {
  await db.transaction('rw', db.attempts, db.completions, async () => {
    await db.attempts.put(attempt);
    if (completion) await db.completions.put(completion);
  });
}

export async function resetAll(): Promise<void> {
  await db.transaction('rw', [db.attempts, db.completions, db.drafts, db.notes, db.bookmarks, db.reviews, db.settings], async () => {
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
}

