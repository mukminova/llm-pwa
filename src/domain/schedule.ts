const DAY_MS = 24 * 60 * 60 * 1000;
export const TOTAL_HOURS = 320;
export const MODULE_HOURS = 16;

export function totalWeeks(hoursPerWeek: number): number | null {
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek <= 0) return null;
  return Math.ceil(TOTAL_HOURS / hoursPerWeek);
}

export function remainingWeeks(completedModules: number, hoursPerWeek: number): number | null {
  const remainingHours = Math.max(0, TOTAL_HOURS - completedModules * MODULE_HOURS);
  if (hoursPerWeek <= 0) return null;
  return Math.ceil(remainingHours / hoursPerWeek);
}

export function endDate(startDate: string | null, completedModules: number, hoursPerWeek: number): Date | null {
  const weeks = remainingWeeks(completedModules, hoursPerWeek);
  if (!startDate || weeks === null) return null;
  const start = new Date(`${startDate}T00:00:00`);
  return new Date(start.getTime() + (weeks - 1) * 7 * DAY_MS);
}

export function moduleWeekPlan(hoursPerWeek: number): { number: number; from: number; to: number }[] {
  if (hoursPerWeek <= 0) return [];
  const perModule = Math.ceil(MODULE_HOURS / hoursPerWeek);
  const plan: { number: number; from: number; to: number }[] = [];
  let week = 1;
  for (let number = 1; number <= 20; number++) {
    plan.push({ number, from: week, to: week + perModule - 1 });
    week += perModule;
  }
  return plan;
}

export function formatDate(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : '—';
}

