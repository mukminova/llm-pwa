import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { loadCourse } from './content';
import { completionsForVersion } from './domain/progress';
import { reviewKey, updateReview } from './domain/reviews';
import type {
  Attempt,
  Completion,
  Course,
  DiagnosticsResult,
  Draft,
  Review,
  Schedule,
} from './domain/types';

interface AppState {
  course: Course | null;
  loading: boolean;
  error: string | null;
  completionByItem: Map<string, Completion>;
  completedIds: Set<string>;
  attemptsByItem: Map<string, Attempt[]>;
  draftsByItem: Map<string, Draft>;
  notesByItem: Map<string, string>;
  bookmarkedIds: Set<string>;
  reviewsByKey: Map<string, Review>;
  settingsByKey: Map<string, unknown>;
  refresh: () => void;
  markOpened: (itemId: string) => Promise<void>;
  saveExerciseAttempt: (itemId: string, selected: number, passed: boolean) => Promise<void>;
  saveReviewAnswer: (itemId: string, questionIndex: number, correct: boolean) => Promise<void>;
  saveTestAttempt: (itemId: string, answers: number[], correctness: boolean[], correct: number, total: number, passed: boolean, courseVersion: string) => Promise<void>;
  finishLesson: (itemId: string, courseVersion: string) => Promise<void>;
  saveLabCompletion: (itemId: string, courseVersion: string, report: string, stdout: string) => Promise<void>;
  saveNote: (itemId: string, content: string) => Promise<void>;
  toggleBookmark: (itemId: string) => Promise<void>;
  saveDraft: (itemId: string, content: string) => Promise<void>;
  setSetting: (key: string, value: unknown) => Promise<void>;
  deleteSetting: (key: string) => Promise<void>;
}

const StateContext = createContext<AppState | null>(null);

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const refresh = () => setTick((value) => value + 1);

  useEffect(() => {
    loadCourse().then(setCourse).catch((reason: unknown) => setError(String(reason)));
  }, []);

  const attempts = useLiveQuery(() => db.attempts.toArray(), [], []);
  const completions = useLiveQuery(() => db.completions.toArray(), [], []);
  const drafts = useLiveQuery(() => db.drafts.toArray(), [], []);
  const notes = useLiveQuery(() => db.notes.toArray(), [], []);
  const bookmarks = useLiveQuery(() => db.bookmarks.toArray(), [], []);
  const reviews = useLiveQuery(() => db.reviews.toArray(), [], []);
  const settings = useLiveQuery(() => db.settings.toArray(), [], []);

  const value = useMemo<AppState>(() => {
    const courseVersion = course?.courseVersion ?? '';
    const currentCompletions = completionsForVersion(completions ?? [], courseVersion);
    const completionByItem = new Map(currentCompletions.map((completion) => [completion.itemId, completion]));
    const completedIds = new Set(currentCompletions.map((completion) => completion.itemId));
    const attemptsByItem = new Map<string, Attempt[]>();
    for (const attempt of attempts ?? []) {
      const list = attemptsByItem.get(attempt.itemId) ?? [];
      list.push(attempt);
      attemptsByItem.set(attempt.itemId, list);
    }
    const draftsByItem = new Map((drafts ?? []).map((draft) => [draft.itemId, draft]));
    const notesByItem = new Map((notes ?? []).map((note) => [note.itemId, note.content]));
    const bookmarkedIds = new Set((bookmarks ?? []).map((bookmark) => bookmark.itemId));
    const reviewsByKey = new Map((reviews ?? []).map((review) => [review.key, review]));
    const settingsByKey = new Map((settings ?? []).map((setting) => [setting.key, setting.value]));

    return {
      course,
      loading: course === null && error === null,
      error,
      completionByItem,
      completedIds,
      attemptsByItem,
      draftsByItem,
      notesByItem,
      bookmarkedIds,
      reviewsByKey,
      settingsByKey,
      refresh,
      async markOpened(itemId) {
        const existing = attemptsByItem.get(itemId) ?? [];
        if (completedIds.has(itemId) || existing.some((attempt) => attempt.kind === 'open')) return;
        await db.attempts.put({ id: uid(), itemId, kind: 'open', submittedAt: Date.now() });
      },
      async saveExerciseAttempt(itemId, selected, passed) {
        await db.attempts.put({ id: uid(), itemId, kind: 'exercise', submittedAt: Date.now(), selected, passed });
      },
      async saveReviewAnswer(itemId, questionIndex, correct) {
        const key = reviewKey(itemId, questionIndex);
        const prev = reviewsByKey.get(key) ?? null;
        const state = updateReview(prev, correct);
        await db.reviews.put({ key, itemId, questionIndex, ...state });
      },
      async saveTestAttempt(itemId, answers, correctness, correct, total, passed, courseVersion) {
        const attempt: Attempt = { id: uid(), itemId, kind: 'test', submittedAt: Date.now(), answers, correct, total, passed, method: 'auto' };
        const completion: Completion | null = passed
          ? { key: `${courseVersion}:${itemId}`, itemId, courseVersion, completedAt: Date.now(), method: 'auto' }
          : null;
        await db.transaction('rw', db.attempts, db.completions, db.reviews, async () => {
          await db.attempts.put(attempt);
          if (completion) await db.completions.put(completion);
          for (let index = 0; index < correctness.length; index++) {
            const key = reviewKey(itemId, index);
            const prev = reviewsByKey.get(key) ?? null;
            await db.reviews.put({ key, itemId, questionIndex: index, ...updateReview(prev, correctness[index], Date.now()) });
          }
        });
      },
      async finishLesson(itemId, courseVersion) {
        if (completedIds.has(itemId)) return;
        await db.completions.put({ key: `${courseVersion}:${itemId}`, itemId, courseVersion, completedAt: Date.now(), method: 'auto' });
      },
      async saveLabCompletion(itemId, courseVersion, report, stdout) {
        await db.transaction('rw', db.attempts, db.completions, async () => {
          await db.attempts.put({ id: uid(), itemId, kind: 'lab', submittedAt: Date.now(), method: 'manual+auto', report, stdout });
          await db.completions.put({ key: `${courseVersion}:${itemId}`, itemId, courseVersion, completedAt: Date.now(), method: 'manual+auto' });
        });
      },
      async saveNote(itemId, content) {
        await db.notes.put({ itemId, content, updatedAt: Date.now() });
      },
      async toggleBookmark(itemId) {
        if (bookmarkedIds.has(itemId)) await db.bookmarks.delete(itemId);
        else await db.bookmarks.put({ itemId, bookmarkedAt: Date.now() });
      },
      async saveDraft(itemId, content) {
        await db.drafts.put({ itemId, content, updatedAt: Date.now() });
      },
      async setSetting(key, settingValue) {
        await db.settings.put({ key, value: settingValue, updatedAt: Date.now() });
      },
      async deleteSetting(key) {
        await db.settings.delete(key);
      },
    };
  }, [course, error, attempts, completions, drafts, notes, bookmarks, reviews, settings]);

  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}

export function useAppState(): AppState {
  const value = useContext(StateContext);
  if (!value) throw new Error('useAppState must be used inside AppStateProvider');
  return value;
}

export function diagnosticsResult(settings: Map<string, unknown>): DiagnosticsResult | undefined {
  return settings.get('diagnostics') as DiagnosticsResult | undefined;
}

export function scheduleValue(settings: Map<string, unknown>): Schedule {
  return (settings.get('schedule') as Schedule | undefined) ?? { startDate: null, days: [], hoursPerWeek: 8, history: [] };
}

