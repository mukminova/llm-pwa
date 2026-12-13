import { z } from 'zod';
import type { Course, Diagnostics, ItemContent, ItemManifest, ModuleMeta } from './domain/types';

const itemManifestSchema = z.object({
  id: z.string(),
  kind: z.enum(['lesson', 'lab', 'test']),
  required: z.boolean(),
  minutes: z.number(),
  title: z.string(),
  contentPath: z.string().nullable(),
});

const moduleManifestSchema = z.object({
  id: z.string(),
  number: z.number(),
  weeks: z.array(z.number()).length(2),
  title: z.string(),
  subtitle: z.string(),
  minutes: z.number(),
  published: z.boolean(),
  prerequisites: z.array(z.string()),
  items: z.array(itemManifestSchema).length(5),
});

const courseSchema = z.object({
  schemaVersion: z.number(),
  courseVersion: z.string(),
  title: z.string(),
  totalMinutes: z.number(),
  modules: z.array(moduleManifestSchema),
});

const choiceQuestionSchema = z.object({
  prompt: z.string(),
  options: z.array(z.string()),
  correctIndex: z.number(),
  hint: z.string().optional(),
  walkthrough: z.string().optional(),
});

const lessonSchema = z.object({
  id: z.string(),
  kind: z.literal('lesson'),
  title: z.string(),
  minutes: z.number(),
  markdownPath: z.string(),
  result: z.string().optional(),
  exercise: choiceQuestionSchema.extend({ code: z.string().optional() }),
  questions: z.array(choiceQuestionSchema),
});

const testOptionSchema = z.object({ text: z.string(), explanation: z.string() });

const testSchema = z.object({
  id: z.string(),
  kind: z.literal('test'),
  title: z.string(),
  minutes: z.number(),
  passThreshold: z.number(),
  questions: z.array(z.object({
    prompt: z.string(),
    options: z.array(testOptionSchema),
    correctIndex: z.number(),
  })),
});

const labSchema = z.object({
  id: z.string(),
  kind: z.literal('lab'),
  title: z.string(),
  minutes: z.number(),
  markdownPath: z.string(),
  files: z.array(z.object({ name: z.string(), path: z.string(), kind: z.string() })),
  referencePath: z.string(),
  reportPrompt: z.string(),
  expectedMarkers: z.array(z.string()),
  rubric: z.array(z.string()),
});

const moduleMetaSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  published: z.boolean(),
  weeks: z.array(z.number()),
  minutes: z.number(),
  glossary: z.array(z.object({ term: z.string(), definition: z.string() })),
  sources: z.array(z.object({ label: z.string(), url: z.string(), section: z.string(), note: z.string() })),
  commands: z.object({ macos: z.string().optional(), linux: z.string().optional() }),
  resourceLimits: z.string(),
});

const diagnosticsSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  groups: z.array(z.object({
    id: z.string(),
    title: z.string(),
    questions: z.array(z.object({
      prompt: z.string(),
      options: z.array(testOptionSchema),
      correctIndex: z.number(),
    })),
  })),
  guidance: z.record(z.string()),
});

const cache = new Map<string, unknown>();

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить ${url}: ${response.status}`);
  return response.text();
}

export async function fetchJson<T>(url: string): Promise<T> {
  if (cache.has(url)) return cache.get(url) as T;
  const data = JSON.parse(await fetchText(url)) as T;
  cache.set(url, data);
  return data;
}

export async function loadText(url: string): Promise<string> {
  if (cache.has(url)) return cache.get(url) as string;
  const text = await fetchText(url);
  cache.set(url, text);
  return text;
}

let coursePromise: Promise<Course> | null = null;

export function loadCourse(): Promise<Course> {
  if (!coursePromise) {
    coursePromise = fetchJson<unknown>('/content/course.json').then((raw) => {
      const course = courseSchema.parse(raw);
      for (const module of course.modules) {
        for (const item of module.items) {
          (item as ItemManifest).moduleId = module.id;
          (item as ItemManifest).moduleTitle = module.title;
        }
      }
      return course as Course;
    });
  }
  return coursePromise;
}

export async function loadModuleMeta(moduleId: string): Promise<ModuleMeta> {
  return fetchJson<ModuleMeta>(`/content/modules/${moduleId}/module.json`).then((raw) => moduleMetaSchema.parse(raw));
}

export async function loadItemContent(item: ItemManifest): Promise<ItemContent> {
  const raw = await fetchJson<unknown>(`/content/modules/${item.moduleId}/${item.contentPath}`);
  if (item.kind === 'lesson') return lessonSchema.parse(raw) as ItemContent;
  if (item.kind === 'test') return testSchema.parse(raw) as ItemContent;
  return labSchema.parse(raw) as ItemContent;
}

export function loadDiagnostics(): Promise<Diagnostics> {
  return fetchJson<Diagnostics>('/content/diagnostics.json').then((raw) => diagnosticsSchema.parse(raw));
}

