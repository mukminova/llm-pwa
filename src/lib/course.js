let coursePromise = null;
const contentCache = new Map();

export async function loadCourse() {
  if (!coursePromise) {
    coursePromise = fetch('/content/course.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Не удалось загрузить манифест курса: ${response.status}`);
        return response.json();
      })
      .then((course) => {
        for (const module of course.modules) {
          for (const item of module.items) {
            item.moduleId = module.id;
            item.moduleTitle = module.title;
          }
        }
        return course;
      });
  }
  return coursePromise;
}

export function findModule(course, moduleId) {
  return course.modules.find((module) => module.id === moduleId) || null;
}

export function findItem(course, moduleId, itemId) {
  const module = findModule(course, moduleId);
  if (!module) return null;
  return module.items.find((item) => item.id === itemId) || null;
}

export async function loadContent(item) {
  if (!item.contentPath) return null;
  const url = `/content/modules/${item.moduleId}/${item.contentPath}`;
  if (contentCache.has(url)) return contentCache.get(url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить ${url}: ${response.status}`);
  const data = await response.json();
  contentCache.set(url, data);
  return data;
}

export async function loadText(url) {
  if (contentCache.has(url)) return contentCache.get(url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить ${url}: ${response.status}`);
  const text = await response.text();
  contentCache.set(url, text);
  return text;
}

