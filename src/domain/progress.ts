import type { Attempt, Completion, Course, Draft, ItemManifest, ModuleManifest } from './types';

export type ItemState = 'done' | 'in-progress' | 'not-started';

export function itemState(
  completion: Completion | undefined,
  attempts: Attempt[] | undefined,
  draft: Draft | undefined,
): ItemState {
  if (completion) return 'done';
  const touched = (attempts && attempts.length > 0) || (draft && draft.content.length > 0);
  return touched ? 'in-progress' : 'not-started';
}

export function requiredItems(module: ModuleManifest): ItemManifest[] {
  return module.items.filter((item) => item.required);
}

export function moduleProgress(module: ModuleManifest, completedIds: ReadonlySet<string>) {
  const required = requiredItems(module);
  const done = required.filter((item) => completedIds.has(item.id)).length;
  return { done, total: required.length, percent: required.length ? Math.round((done / required.length) * 100) : 0 };
}

export function courseProgress(course: Course, completedIds: ReadonlySet<string>) {
  const items = course.modules.flatMap((module) => requiredItems(module));
  const done = items.filter((item) => completedIds.has(item.id)).length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
}

export function publishedCount(course: Course): number {
  return course.modules.filter((module) => module.published).length;
}

export function completionsForVersion(completions: Completion[], courseVersion: string): Completion[] {
  return completions.filter((completion) => completion.courseVersion === courseVersion);
}

export function findNextIncomplete(course: Course, completedIds: ReadonlySet<string>): ItemManifest | null {
  for (const module of course.modules) {
    if (!module.published) continue;
    for (const item of requiredItems(module)) {
      if (!completedIds.has(item.id)) return item;
    }
  }
  return null;
}

export function testPassed(correct: number, total: number, threshold = 0.8): boolean {
  if (total <= 0) return false;
  return correct / total >= threshold;
}

