export function completionKey(courseVersion, itemId) {
  return `${courseVersion}:${itemId}`;
}

export function itemState(item, completion, attempts, draft) {
  if (completion) return 'done';
  const touched = (attempts && attempts.length > 0) || (draft && draft.content && draft.content.length > 0);
  return touched ? 'in-progress' : 'not-started';
}

export function moduleProgress(module, completionsByKey) {
  const required = module.items.filter((item) => item.required);
  const done = required.filter((item) => completionsByKey.has(item.id)).length;
  return { done, total: required.length, percent: required.length ? Math.round((done / required.length) * 100) : 0 };
}

export function courseProgress(course, completionsByKey) {
  const items = [];
  for (const module of course.modules) {
    for (const item of module.items) {
      if (item.required) items.push(item);
    }
  }
  const done = items.filter((item) => completionsByKey.has(item.id)).length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
}

export function publishedCount(course) {
  return course.modules.filter((module) => module.published).length;
}

export function findNextIncomplete(course, completionsByKey, visited = new Set()) {
  for (const module of course.modules) {
    if (!module.published) continue;
    for (const item of module.items) {
      if (!item.required) continue;
      if (!visited.has(item.id) && !completionsByKey.has(item.id)) return item;
    }
  }
  return null;
}

// Тест считается сданным при результате >= 0.8 без округления вверх.
export function testPassed(correct, total, threshold = 0.8) {
  if (total <= 0) return false;
  return correct / total >= threshold;
}

