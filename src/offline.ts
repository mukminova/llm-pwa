import type { Course } from './domain/types';
import { fetchJson } from './content';

export async function moduleResourceUrls(course: Course, moduleId: string): Promise<string[]> {
  const urls = [`/content/modules/${moduleId}/module.json`];
  const module = course.modules.find((item) => item.id === moduleId);
  if (!module) return urls;
  for (const item of module.items) {
    if (!item.contentPath) continue;
    urls.push(`/content/modules/${moduleId}/${item.contentPath}`);
    if (item.kind === 'lesson') {
      urls.push(`/content/modules/${moduleId}/${item.contentPath.replace(/\.json$/, '.md')}`);
    } else if (item.kind === 'lab') {
      try {
        const lab = await fetchJson<{ markdownPath: string; files: { path: string }[]; referencePath: string }>(
          `/content/modules/${moduleId}/${item.contentPath}`,
        );
        urls.push(`/content/modules/${moduleId}/lab/${lab.markdownPath}`);
        for (const file of lab.files) urls.push(`/content/modules/${moduleId}/lab/${file.path}`);
        urls.push(`/content/modules/${moduleId}/lab/${lab.referencePath}`);
      } catch {
        // пропускаем, если манифест лабораторной не удалось прочитать
      }
    }
  }
  return urls;
}

export async function checkOffline(urls: string[]): Promise<{ all: boolean; size: number; missing: string[] }> {
  if (!('caches' in window)) return { all: false, size: 0, missing: urls };
  let size = 0;
  const missing: string[] = [];
  for (const url of urls) {
    const match = await caches.match(url);
    if (match) {
      size += (await match.blob()).size;
    } else {
      missing.push(url);
    }
  }
  return { all: missing.length === 0, size, missing };
}

export async function downloadModule(course: Course, moduleId: string): Promise<void> {
  const urls = await moduleResourceUrls(course, moduleId);
  await Promise.all(urls.map(async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
  }));
}

