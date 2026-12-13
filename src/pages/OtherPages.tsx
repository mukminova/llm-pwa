import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { useAppState, scheduleValue } from '../state';
import { db, resetAll } from '../db';
import { courseProgress, itemState, publishedCount, requiredItems } from '../domain/progress';
import { endDate, formatDate, moduleWeekPlan, remainingWeeks, totalWeeks } from '../domain/schedule';
import { isDue } from '../domain/reviews';
import { ProgressBar, StatusIcon } from '../components';
import type { Attempt, Completion, Course, Draft, Review, Schedule, Setting } from '../domain/types';
import type { BookmarkRow, NoteRow } from '../db';
import { checkOffline, downloadModule, moduleResourceUrls } from '../offline';

const exportSchema = z.object({
  schemaVersion: z.number(),
  courseVersion: z.string(),
  exportedAt: z.string(),
  data: z.object({
    attempts: z.array(z.object({ id: z.string(), itemId: z.string(), kind: z.string(), submittedAt: z.number() }).passthrough()),
    completions: z.array(z.object({ key: z.string(), itemId: z.string(), courseVersion: z.string(), completedAt: z.number(), method: z.string() })),
    drafts: z.array(z.object({ itemId: z.string(), content: z.string(), updatedAt: z.number() })),
    notes: z.array(z.object({ itemId: z.string(), content: z.string(), updatedAt: z.number() })),
    bookmarks: z.array(z.object({ itemId: z.string(), bookmarkedAt: z.number() })),
    reviews: z.array(z.object({ key: z.string(), itemId: z.string(), questionIndex: z.number(), consecutive: z.number(), intervalDays: z.number(), nextDueAt: z.number(), lastCorrect: z.boolean(), updatedAt: z.number() })),
    settings: z.array(z.object({ key: z.string(), value: z.unknown(), updatedAt: z.number() })),
  }),
});

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function useOfflineModules(course: Course | null, refreshKey = 0): Map<string, { all: boolean; size: number }> {
  const [offline, setOffline] = useState<Map<string, { all: boolean; size: number }>>(new Map());
  useEffect(() => {
    let active = true;
    if (!course) return;
    (async () => {
      const result = new Map<string, { all: boolean; size: number }>();
      for (const module of course.modules.filter((item) => item.published)) {
        const urls = await moduleResourceUrls(course, module.id);
        result.set(module.id, await checkOffline(urls));
      }
      if (active) setOffline(result);
    })();
    return () => { active = false; };
  }, [course, refreshKey]);
  return offline;
}

export function AboutPage() {
  return (
    <div className="panel">
      <h1>О курсе</h1>
      <p>«LLM-инженер» — персональный маршрут от основ Python, математики и машинного обучения до разработки, оценки и эксплуатации LLM-системы.</p>
      <p>Основной маршрут — 20 модулей по 16 часов, 320 часов за 40 учебных недель при 8 ч/нед. Каждый модуль содержит три урока, лабораторную и итоговый тест.</p>
      <p><Link to="/course">Вернуться к каталогу</Link></p>
    </div>
  );
}

export function GuidePage() {
  return (
    <div className="panel">
      <h1>Как устроена практика</h1>
      <p>Каждый модуль состоит из пяти обязательных элементов: три урока с упражнениями, лабораторная и итоговый тест.</p>
      <p>Зачёт урока — выполнить встроенное упражнение и нажать «Завершить урок». Тест засчитывается от 80 % без округления. Лабораторная требует отчёта, результата и всех пунктов рубрики.</p>
      <p><Link to="/course">Вернуться к каталогу</Link></p>
    </div>
  );
}

export function PracticePage() {
  const state = useAppState();
  const [moduleFilter, setModuleFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [offline, setOffline] = useState(false);
  const offlineModules = useOfflineModules(state.course);

  if (state.loading || !state.course) return <div className="panel"><p className="muted">Загрузка…</p></div>;
  const modules = state.course.modules.filter((module) => module.published);
  const rows = modules.flatMap((module) => module.items.map((item) => {
    const itemStateValue = itemState(state.completionByItem.get(item.id), state.attemptsByItem.get(item.id), state.draftsByItem.get(item.id));
    return { module, item, itemStateValue };
  })).filter(({ module, item, itemStateValue }) => {
    if (moduleFilter !== 'all' && module.id !== moduleFilter) return false;
    if (typeFilter !== 'all' && item.kind !== typeFilter) return false;
    if (statusFilter !== 'all' && itemStateValue !== statusFilter) return false;
    if (offline && !offlineModules.get(module.id)?.all) return false;
    return true;
  });

  return (
    <div className="panel">
      <h1>Практика</h1>
      <div className="filters">
        <label>Модуль
          <select className="field" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
            <option value="all">Все</option>
            {modules.map((module) => <option key={module.id} value={module.id}>{module.id} · {module.title}</option>)}
          </select>
        </label>
        <label>Тип
          <select className="field" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">Все</option><option value="lesson">Урок</option><option value="lab">Лабораторная</option><option value="test">Тест</option>
          </select>
        </label>
        <label>Статус
          <select className="field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Все</option><option value="not-started">Не начат</option><option value="in-progress">В работе</option><option value="done">Пройден</option>
          </select>
        </label>
        <label className="check-option"><input type="checkbox" checked={offline} onChange={(e) => setOffline(e.target.checked)} /> Доступно без сети</label>
      </div>
      {rows.length ? (
        <ul className="check-list">
          {rows.map(({ module, item, itemStateValue }) => (
            <li key={item.id}>
              <Link to={`/modules/${module.id}/items/${item.id}`}>
                <StatusIcon state={itemStateValue} />
                <span>{item.title} <span className="muted">({item.kind === 'lesson' ? 'Урок' : item.kind === 'lab' ? 'Лабораторная' : 'Тест'}{offlineModules.get(module.id)?.all ? ', офлайн' : ''})</span></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="empty-state">Ничего не найдено по выбранным фильтрам.</p>}
    </div>
  );
}

export function ProgressPage() {
  const state = useAppState();
  if (state.loading || !state.course) return <div className="panel"><p className="muted">Загрузка…</p></div>;
  const total = courseProgress(state.course, state.completedIds);
  const published = publishedCount(state.course);
  const completedModules = state.course.modules.filter((module) => module.published && requiredItems(module).every((item) => state.completedIds.has(item.id))).length;
  const labsDone = state.course.modules.flatMap((module) => module.items).filter((item) => item.kind === 'lab' && state.completedIds.has(item.id)).length;
  const testsDone = state.course.modules.flatMap((module) => module.items).filter((item) => item.kind === 'test' && state.completedIds.has(item.id)).length;
  const due: { module: string; itemId: string; title: string; questionIndex: number }[] = [];
  for (const review of state.reviewsByKey.values()) {
    const module = state.course.modules.find((m) => m.items.some((i) => i.id === review.itemId));
    const item = module?.items.find((i) => i.id === review.itemId);
    if (module && item && isDue(review)) due.push({ module: module.id, itemId: item.id, title: item.title, questionIndex: review.questionIndex });
  }
  return (
    <div className="panel">
      <h1>Прогресс</h1>
      <p>Пройдено {total.done} из {total.total} · {total.percent} %</p>
      <ProgressBar value={total.done} max={total.total} label="Общий прогресс курса" />
      <ul className="check-list">
        <li>Завершённые модули: {completedModules} из {published} опубликованных</li>
        <li>Лабораторные: {labsDone} из 20</li>
        <li>Итоговые тесты: {testsDone} из 20</li>
      </ul>
      <h2>Повторение</h2>
      {due.length ? <ul className="check-list">{due.map((row) => <li key={`${row.itemId}:${row.questionIndex}`}><Link to={`/modules/${row.module}/items/${row.itemId}`}>{row.title} · вопрос {row.questionIndex + 1}</Link></li>)}</ul>
        : <p className="muted">Нет вопросов, требующих повторения.</p>}
    </div>
  );
}

export function SettingsPage() {
  const state = useAppState();
  const [form, setForm] = useState(() => scheduleValue(state.settingsByKey));
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [pendingImport, setPendingImport] = useState<z.infer<typeof exportSchema> | null>(null);
  const [dataMessage, setDataMessage] = useState('');
  const [offlineTick, setOfflineTick] = useState(0);
  const publishedModules = state.course ? state.course.modules.filter((module) => module.published) : [];
  const offlineModules = useOfflineModules(state.course, offlineTick);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (state.loading || !state.course) return <div className="panel"><p className="muted">Загрузка…</p></div>;
  const schedule: Schedule = scheduleValue(state.settingsByKey);
  const weeks = totalWeeks(form.hoursPerWeek);
  const completedModules = state.course.modules.filter((module) => module.published && requiredItems(module).every((item) => state.completedIds.has(item.id))).length;
  const remaining = remainingWeeks(completedModules, form.hoursPerWeek);
  const finish = endDate(form.startDate, completedModules, form.hoursPerWeek, form.days);
  const plan = moduleWeekPlan(form.hoursPerWeek);
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const save = async () => {
    const entry = { changedAt: Date.now(), startDate: form.startDate, days: form.days, hoursPerWeek: form.hoursPerWeek };
    const next: Schedule = { startDate: form.startDate, days: form.days, hoursPerWeek: form.hoursPerWeek, history: [...(schedule.history ?? []), entry].slice(-20) };
    await state.setSetting('schedule', next);
    setForm(next);
  };

  const handleInstall = async () => {
    await installPrompt?.prompt();
    setInstallPrompt(null);
  };

  const exportData = async () => {
    const payload = {
      schemaVersion: 2,
      courseVersion: state.course?.courseVersion ?? '',
      exportedAt: new Date().toISOString(),
      data: {
        attempts: await db.attempts.toArray(),
        completions: await db.completions.toArray(),
        drafts: await db.drafts.toArray(),
        notes: await db.notes.toArray(),
        bookmarks: await db.bookmarks.toArray(),
        reviews: await db.reviews.toArray(),
        settings: await db.settings.toArray(),
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `llm-pwa-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (file: File) => {
    setDataMessage('');
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      setDataMessage('Битый JSON: не удалось разобрать файл.');
      return;
    }
    const result = exportSchema.safeParse(parsed);
    if (!result.success) {
      setDataMessage(`Неверная схема экспорта: ${result.error.issues[0]?.message ?? 'неизвестная ошибка'}`);
      return;
    }
    setPendingImport(result.data);
  };

  const applyImport = async () => {
    if (!pendingImport) return;
    const { data } = pendingImport;
    try {
      await db.transaction('rw', [db.attempts, db.completions, db.drafts, db.notes, db.bookmarks, db.reviews, db.settings], async () => {
        await Promise.all([
          db.attempts.clear(), db.completions.clear(), db.drafts.clear(), db.notes.clear(),
          db.bookmarks.clear(), db.reviews.clear(), db.settings.clear(),
        ]);
        await Promise.all([
          db.attempts.bulkPut(data.attempts as Attempt[]),
          db.completions.bulkPut(data.completions as Completion[]),
          db.drafts.bulkPut(data.drafts as Draft[]),
          db.notes.bulkPut(data.notes as NoteRow[]),
          db.bookmarks.bulkPut(data.bookmarks as BookmarkRow[]),
          db.reviews.bulkPut(data.reviews as Review[]),
          db.settings.bulkPut(data.settings as Setting[]),
        ]);
      });
      setPendingImport(null);
      setDataMessage('Импорт выполнен.');
    } catch (reason) {
      setDataMessage(`Ошибка импорта: ${String(reason)}`);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Сбросить весь прогресс, заметки и настройки? Это действие необратимо.')) return;
    await resetAll();
  };

  return (
    <div className="panel">
      <h1>Настройки</h1>
      <ul className="check-list">
        <li>Версия курса: {state.course.courseVersion}</li>
        <li>Опубликовано модулей: {publishedCount(state.course)} из {state.course.modules.length}</li>
      </ul>
      <h2>Расписание</h2>
      <div className="schedule-form">
        <label className="field-label">Дата старта</label>
        <input className="field" type="date" value={form.startDate ?? ''} onChange={(e) => setForm({ ...form, startDate: e.target.value || null })} />
        <label className="field-label">Дни занятий</label>
        <div className="day-picker">
          {days.map((label, index) => (
            <label key={index}><input type="checkbox" checked={form.days.includes(index)} onChange={(e) => {
              setForm({ ...form, days: e.target.checked ? [...form.days, index] : form.days.filter((d) => d !== index) });
            }} /> {label}</label>
          ))}
        </div>
        <label className="field-label">Часов в неделю (2–20)</label>
        <input className="field" type="number" min={2} max={20} value={form.hoursPerWeek}
          onChange={(e) => setForm({ ...form, hoursPerWeek: Number(e.target.value) || 8 })} />
        <p className="muted">Полный курс: {weeks ?? '—'} недель · осталось: {remaining ?? '—'} недель · финиш: {formatDate(finish)}</p>
        <button className="btn primary" type="button" onClick={() => void save()}>Сохранить темп</button>
      </div>
      {plan.length > 0 && <details><summary>План по модулям</summary><ul className="check-list">{plan.map((p) => <li key={p.number}>Модуль {p.number} — недели {p.from}–{p.to}</li>)}</ul></details>}
      <h2>Офлайн</h2>
      <ul className="check-list">
        {publishedModules.map((module) => (
          <li key={module.id}>
            <span>{module.title}: {offlineModules.get(module.id)?.all ? `доступен офлайн (${formatSize(offlineModules.get(module.id)?.size ?? 0)})` : 'не полностью кэширован'}</span>
            <button className="btn" type="button" onClick={async () => {
              if (!state.course) return;
              await downloadModule(state.course, module.id);
              setOfflineTick((value) => value + 1);
            }}>Скачать</button>
          </li>
        ))}
      </ul>
      <p className="muted">Внешние ссылки и зависимости лабораторных (например, numpy и pytest) в офлайн-пакет не входят — их нужно установить отдельно.</p>
      <h2>Приложение</h2>
      {installPrompt && <button className="btn primary" type="button" onClick={() => void handleInstall()}>Установить приложение</button>}
      {!installPrompt && (
        <p className="muted">Установка: в Safari на iOS — «Поделиться» → «На экран „Домой“»; в Chrome и Edge — пункт «Установить приложение» в меню браузера.</p>
      )}
      <h2>Данные</h2>
      <div className="data-actions">
        <button className="btn" type="button" onClick={() => void exportData()}>Экспорт</button>
        <label className="btn">Импорт
          <input type="file" accept="application/json" hidden onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void importData(file);
          }} />
        </label>
        <button className="btn" type="button" onClick={() => void handleReset()}>Сбросить</button>
      </div>
      {dataMessage && <p className="muted">{dataMessage}</p>}
      {pendingImport && (
        <div className="notice">
          <p>Импорт заменит текущие данные. В файле: попыток {pendingImport.data.attempts.length}, зачётов {pendingImport.data.completions.length}, заметок {pendingImport.data.notes.length}, настроек {pendingImport.data.settings.length}.</p>
          {pendingImport.courseVersion !== state.course?.courseVersion && (
            <p>Версия курса в файле ({pendingImport.courseVersion}) отличается от текущей ({state.course?.courseVersion}).</p>
          )}
          <div className="data-actions">
            <button className="btn" type="button" onClick={() => void exportData()}>Скачать резервную копию</button>
            <button className="btn primary" type="button" onClick={() => void applyImport()}>Применить замену</button>
            <button className="btn" type="button" onClick={() => setPendingImport(null)}>Отмена</button>
          </div>
        </div>
      )}
      <p className="muted">Экспорт сохраняет все попытки, зачёты, черновики, заметки, закладки, повторения и настройки. Очистка данных браузера может удалить результаты.</p>
    </div>
  );
}

export function NotFoundPage() {
  return <div className="panel"><h1>Страница не найдена</h1><p><Link to="/course">Вернуться к каталогу</Link></p></div>;
}

