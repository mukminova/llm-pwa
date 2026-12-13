export type ItemKind = 'lesson' | 'lab' | 'test';

export interface ItemManifest {
  id: string;
  kind: ItemKind;
  required: boolean;
  minutes: number;
  title: string;
  contentPath: string | null;
  moduleId: string;
  moduleTitle: string;
}

export interface ModuleManifest {
  id: string;
  number: number;
  weeks: number[];
  title: string;
  subtitle: string;
  minutes: number;
  published: boolean;
  prerequisites: string[];
  items: ItemManifest[];
}

export interface Course {
  schemaVersion: number;
  courseVersion: string;
  title: string;
  totalMinutes: number;
  modules: ModuleManifest[];
}

export interface ChoiceQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  hint?: string;
  walkthrough?: string;
}

export interface LessonExercise extends ChoiceQuestion {
  code?: string;
}

export interface LessonContent {
  id: string;
  kind: 'lesson';
  title: string;
  minutes: number;
  markdownPath: string;
  result?: string;
  exercise: LessonExercise;
  questions: ChoiceQuestion[];
}

export interface TestOption {
  text: string;
  explanation: string;
}

export interface TestQuestion {
  prompt: string;
  options: TestOption[];
  correctIndex: number;
}

export interface TestContent {
  id: string;
  kind: 'test';
  title: string;
  minutes: number;
  passThreshold: number;
  questions: TestQuestion[];
}

export interface LabFile {
  name: string;
  path: string;
  kind: string;
}

export interface LabContent {
  id: string;
  kind: 'lab';
  title: string;
  minutes: number;
  markdownPath: string;
  files: LabFile[];
  referencePath: string;
  reportPrompt: string;
  expectedMarkers: string[];
  rubric: string[];
}

export type ItemContent = LessonContent | TestContent | LabContent;

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface Source {
  label: string;
  url: string;
  section: string;
  note: string;
}

export interface ModuleMeta {
  id: string;
  title: string;
  subtitle: string;
  published: boolean;
  weeks: number[];
  minutes: number;
  glossary: GlossaryEntry[];
  sources: Source[];
  commands: { macos?: string; linux?: string };
  resourceLimits: string;
}

export interface DiagnosticsGroup {
  id: string;
  title: string;
  questions: TestQuestion[];
}

export interface Diagnostics {
  id: string;
  title: string;
  description: string;
  groups: DiagnosticsGroup[];
  guidance: Record<string, string>;
}

export interface Attempt {
  id: string;
  itemId: string;
  kind: string;
  submittedAt: number;
  [key: string]: unknown;
}

export interface Completion {
  key: string;
  itemId: string;
  courseVersion: string;
  completedAt: number;
  method: string;
}

export interface Draft {
  itemId: string;
  content: string;
  updatedAt: number;
}

export interface Setting {
  key: string;
  value: unknown;
  updatedAt: number;
}

export interface Review {
  key: string;
  itemId: string;
  questionIndex: number;
  consecutive: number;
  intervalDays: number;
  nextDueAt: number;
  lastCorrect: boolean;
  updatedAt: number;
}

export interface Schedule {
  startDate: string | null;
  days: number[];
  hoursPerWeek: number;
  history: { changedAt: number; startDate: string | null; days: number[]; hoursPerWeek: number }[];
}

export interface DiagnosticsResult {
  skipped: boolean;
  scores?: Record<string, { correct: number; total: number }>;
  submittedAt: number;
}

