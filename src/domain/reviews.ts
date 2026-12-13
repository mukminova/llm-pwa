const DAY_MS = 24 * 60 * 60 * 1000;

export function reviewKey(itemId: string, questionIndex: number): string {
  return `${itemId}:${questionIndex}`;
}

export function updateReview(
  prev: { consecutive?: number } | null,
  correct: boolean,
  now = Date.now(),
) {
  if (!correct) {
    return { consecutive: 0, intervalDays: 1, nextDueAt: now + DAY_MS, lastCorrect: false, updatedAt: now };
  }
  const consecutive = (prev && prev.consecutive ? prev.consecutive : 0) + 1;
  const intervalDays = consecutive >= 3 ? 7 : consecutive === 2 ? 3 : 1;
  return { consecutive, intervalDays, nextDueAt: now + intervalDays * DAY_MS, lastCorrect: true, updatedAt: now };
}

export function isDue(review: { nextDueAt?: number } | null, now = Date.now()): boolean {
  return !review || !review.nextDueAt || review.nextDueAt <= now;
}

