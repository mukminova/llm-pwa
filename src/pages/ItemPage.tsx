import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppState } from '../state';
import { loadItemContent, loadText } from '../content';
import { Breadcrumb, CodeBlock, Loading, MarkdownView, NotePanel } from '../components';
import { testPassed } from '../domain/progress';
import type { LabContent, LessonContent, TestContent } from '../domain/types';

// Shuffle presentation only. Saved attempts and radio values use the original index.
function displayOrder<T>(options: readonly T[], key: string) {
  const rows = options.map((option, index) => ({ option, index }));
  let seed = 2166136261;
  for (const char of key) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  for (let i = rows.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  return rows;
}

function useItem() {
  const { moduleId = '', itemId = '' } = useParams();
  const state = useAppState();
  const [content, setContent] = useState<LessonContent | TestContent | LabContent | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [failed, setFailed] = useState<string | null>(null);
  const item = state.course?.modules.find((m) => m.id === moduleId)?.items.find((i) => i.id === itemId);

  useEffect(() => {
    if (!item || !item.contentPath) return;
    state.markOpened(item.id);
    let active = true;
    loadItemContent(item).then(async (value) => {
      if (!active) return;
      setContent(value);
      if (value.kind === 'lesson') {
        const md = await loadText(`/content/modules/${item.moduleId}/lessons/${value.markdownPath}`);
        if (active) setMarkdown(md);
      } else if (value.kind === 'lab') {
        const md = await loadText(`/content/modules/${item.moduleId}/lab/${value.markdownPath}`);
        if (active) setMarkdown(md);
      }
    }).catch((reason: unknown) => setFailed(String(reason)));
    return () => { active = false; };
  }, [item?.id]);

  return { moduleId, itemId, item, content, markdown, failed };
}

function LessonView({ itemId, moduleId, content, markdown }: {
  itemId: string;
  moduleId: string;
  content: LessonContent;
  markdown: string;
}) {
  const state = useAppState();
  const attempts = state.attemptsByItem.get(itemId) ?? [];
  const passed = attempts.some((attempt) => attempt.kind === 'exercise' && attempt.passed === true);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number | undefined>>({});
  const [reviewDone, setReviewDone] = useState<Record<number, boolean>>({});

  const module = state.course?.modules.find((m) => m.id === moduleId);
  const nextItem = module?.items[module.items.findIndex((i) => i.id === itemId) + 1];

  return (
    <div className="item-page">
      <div className="item-head">
        <Breadcrumb parts={[
          { label: 'Курс', href: '/course' },
          { label: module?.title ?? moduleId, href: `/modules/${moduleId}` },
          { label: content.title, href: `/modules/${moduleId}/items/${itemId}` },
        ]} />
        <h1>{content.title}</h1>
        <p className="muted">{content.minutes} минут</p>
      </div>
      <div className="lesson-layout">
        <div className="lesson-body">
          {content.result && <MarkdownView source={`**Проверяемый результат.** ${content.result}`} />}
          <MarkdownView source={markdown} />
          <section className="exercise">
            <div className="exercise-label">Упражнение</div>
            <p>{content.exercise.prompt}</p>
            {content.exercise.code && <CodeBlock code={content.exercise.code} label="python" />}
            {displayOrder(content.exercise.options, itemId + content.exercise.prompt).map(({ option, index }) => (
              <label className={`option${submitted && passed && index === content.exercise.correctIndex ? ' correct' : ''}${submitted && !passed && index === selected ? ' wrong' : ''}`} key={index}>
                <input type="radio" name="exercise" value={index} checked={selected === index} onChange={() => setSelected(index)} />
                <span>{option}</span>
              </label>
            ))}
            {!passed && (
              <button className="btn primary" type="button" onClick={async () => {
                if (selected === null) return;
                const ok = selected === content.exercise.correctIndex;
                await state.saveExerciseAttempt(itemId, selected, ok);
                setSubmitted(true);
              }}>Проверить</button>
            )}
            {submitted && (passed
              ? <div className="feedback ok">Верно. Упражнение засчитано.<div className="walkthrough"><MarkdownView source={content.exercise.walkthrough ?? ''} /></div></div>
              : <div className="feedback err">Пока неверно.<div className="feedback hint">Подсказка: {content.exercise.hint ?? ''}</div></div>)}
          </section>

          {content.questions.map((question, qIndex) => (
            <section className="question-block" key={qIndex}>
              <div className="question-label">Вопрос {qIndex + 1}</div>
              <p>{question.prompt}</p>
              {displayOrder(question.options, itemId + question.prompt).map(({ option, index }) => (
                <label className={`option${reviewDone[qIndex] ? (index === question.correctIndex ? ' correct' : index === answers[qIndex] ? ' wrong' : '') : ''}`} key={index}>
                  <input type="radio" name={`q${qIndex}`} value={index} checked={answers[qIndex] === index}
                    onChange={() => setAnswers((prev) => ({ ...prev, [qIndex]: index }))} disabled={reviewDone[qIndex]} />
                  <span>{option}</span>
                </label>
              ))}
              {!reviewDone[qIndex] && (
                <button className="btn" type="button" onClick={async () => {
                  if (answers[qIndex] === undefined) return;
                  const ok = answers[qIndex] === question.correctIndex;
                  await state.saveReviewAnswer(itemId, qIndex, ok);
                  setReviewDone((prev) => ({ ...prev, [qIndex]: true }));
                }}>Проверить</button>
              )}
            </section>
          ))}

          <NotePanel itemId={itemId} content={state.notesByItem.get(itemId) ?? ''} bookmarked={state.bookmarkedIds.has(itemId)}
            onNote={(value) => state.saveNote(itemId, value)} onBookmark={() => state.toggleBookmark(itemId)} />

          <div className="lesson-actions">
            <Link className="btn" to={`/modules/${moduleId}`}>Назад</Link>
            <button className="btn primary" type="button" disabled={!passed || state.completedIds.has(itemId)}
              onClick={() => state.finishLesson(itemId, state.course?.courseVersion ?? '')}>
              {state.completedIds.has(itemId) ? 'Урок пройден' : 'Завершить урок'}
            </button>
            {nextItem && <Link className="btn" to={`/modules/${moduleId}/items/${nextItem.id}`}>Далее</Link>}
          </div>
        </div>
        <aside className="lesson-toc">
          <details open>
            <summary>Оглавление</summary>
            <ol>
              {markdown.split('\n').filter((line) => /^##\s+/.test(line)).map((line, index) => (
                <li key={index}><a href={`#sec-${index}`}>{line.replace(/^##\s+/, '').replace(/[*`]/g, '')}</a></li>
              ))}
            </ol>
          </details>
        </aside>
      </div>
    </div>
  );
}

function TestView({ itemId, moduleId, content }: { itemId: string; moduleId: string; content: TestContent }) {
  const state = useAppState();
  const [answers, setAnswers] = useState<Record<number, number | undefined>>({});
  const [last, setLast] = useState<{ answers: number[]; correct: number; total: number; passed: boolean } | null>(null);
  const [retry, setRetry] = useState(false);
  const module = state.course?.modules.find((m) => m.id === moduleId);
  const previous = state.attemptsByItem.get(itemId)?.filter((attempt) => attempt.kind === 'test').slice(-1)[0];
  const shown = last ?? (previous ? {
    answers: previous.answers as number[],
    correct: previous.correct as number,
    total: previous.total as number,
    passed: previous.passed as boolean,
  } : null);
  const showForm = !shown || retry;

  const submit = async () => {
    if (content.questions.some((_, index) => answers[index] === undefined)) return;
    const answerList = content.questions.map((_, index) => answers[index] as number);
    const correctness = content.questions.map((question, index) => answers[index] === question.correctIndex);
    const correct = correctness.filter(Boolean).length;
    const passed = testPassed(correct, content.questions.length, content.passThreshold);
    await state.saveTestAttempt(itemId, answerList, correctness, correct, content.questions.length, passed, state.course?.courseVersion ?? '');
    setLast({ answers: answerList, correct, total: content.questions.length, passed });
    setRetry(false);
  };

  return (
    <div className="item-page">
      <div className="item-head">
        <Breadcrumb parts={[
          { label: 'Курс', href: '/course' },
          { label: module?.title ?? moduleId, href: `/modules/${moduleId}` },
          { label: content.title, href: `/modules/${moduleId}/items/${itemId}` },
        ]} />
        <h1>{content.title}</h1>
        <p className="muted">{content.minutes} минут · зачёт от 80 % без округления</p>
      </div>
      <div className="panel">
        {showForm ? (
          <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
            {content.questions.map((question, qIndex) => (
              <section className="question-block" key={qIndex}>
                <div className="question-label">Вопрос {qIndex + 1} из {content.questions.length}</div>
                <p>{question.prompt}</p>
                {displayOrder(question.options, itemId + question.prompt).map(({ option, index }) => (
                  <label className="option" key={index}>
                    <input type="radio" name={`q${qIndex}`} value={index} checked={answers[qIndex] === index}
                      onChange={() => setAnswers((prev) => ({ ...prev, [qIndex]: index }))} />
                    <span>{option.text}</span>
                  </label>
                ))}
              </section>
            ))}
            <button className="btn primary" type="submit">Завершить тест</button>
          </form>
        ) : (
          <>
            <div className={`feedback ${shown?.passed ? 'ok' : 'err'}`}>{shown?.correct} из {shown?.total} · {shown ? Math.round((shown.correct / shown.total) * 100) : 0} % · {shown?.passed ? 'зачёт' : 'не зачтено'}</div>
            {content.questions.map((question, qIndex) => (
              <section className="question-block" key={qIndex}>
                <div className="question-label">Вопрос {qIndex + 1} · {shown && shown.answers[qIndex] === question.correctIndex ? 'верно' : 'неверно'}</div>
                <p>{question.prompt}</p>
                {displayOrder(question.options, itemId + question.prompt).map(({ option, index }) => (
                  <div className={`option${index === question.correctIndex ? ' correct' : ''}${shown && index === shown.answers[qIndex] && index !== question.correctIndex ? ' wrong' : ''}`} key={index}>
                    <div><strong>{option.text}</strong></div>
                    <div className="muted">{option.explanation}</div>
                  </div>
                ))}
              </section>
            ))}
            <button className="btn" type="button" onClick={() => { setLast(null); setRetry(true); setAnswers({}); }}>Повторить тест</button>
          </>
        )}
        <NotePanel itemId={itemId} content={state.notesByItem.get(itemId) ?? ''} bookmarked={state.bookmarkedIds.has(itemId)}
          onNote={(value) => state.saveNote(itemId, value)} onBookmark={() => state.toggleBookmark(itemId)} />
      </div>
    </div>
  );
}

function LabView({ itemId, moduleId, content, markdown }: { itemId: string; moduleId: string; content: LabContent; markdown: string }) {
  const state = useAppState();
  const module = state.course?.modules.find((m) => m.id === moduleId);
  const [tab, setTab] = useState<'condition' | 'solution' | 'check' | 'review'>('condition');
  const draftRaw = state.draftsByItem.get(itemId)?.content;
  const draft = useMemo(() => {
    try { return draftRaw ? JSON.parse(draftRaw) as { report?: string; stdout?: string; rubric?: number[] } : {}; }
    catch { return {}; }
  }, [draftRaw]);
  const [report, setReport] = useState(draft.report ?? '');
  const [stdout, setStdout] = useState(draft.stdout ?? '');
  const [rubric, setRubric] = useState<number[]>(draft.rubric ?? []);
  const [results, setResults] = useState<string[] | null>(null);

  const saveDraft = (next: { report?: string; stdout?: string; rubric?: number[] }) => {
    state.saveDraft(itemId, JSON.stringify({ report, stdout, rubric, ...next }));
  };

  const check = () => {
    const normalized = stdout.toLowerCase().replace(/\s+/g, '');
    const markers = content.expectedMarkers.map((marker) => ({ marker, ok: normalized.includes(marker.toLowerCase().replace(/\s+/g, '')) }));
    const all = markers.every((m) => m.ok) && report.trim().length > 0 && content.rubric.every((_, index) => rubric.includes(index));
    setResults([
      `Отчёт заполнен: ${report.trim().length > 0 ? 'да' : 'нет'}`,
      ...markers.map((m) => `Вывод содержит «${m.marker}»: ${m.ok ? 'да' : 'нет'}`),
      `Все пункты рубрики отмечены: ${content.rubric.every((_, index) => rubric.includes(index)) ? 'да' : 'нет'}`,
      all ? 'Все условия выполнены' : 'Не все условия выполнены',
    ]);
  };

  return (
    <div className="item-page">
      <div className="item-head">
        <Breadcrumb parts={[
          { label: 'Курс', href: '/course' },
          { label: module?.title ?? moduleId, href: `/modules/${moduleId}` },
          { label: content.title, href: `/modules/${moduleId}/items/${itemId}` },
        ]} />
        <h1>{content.title}</h1>
        <p className="muted">{content.minutes} минут</p>
      </div>
      <div className="panel">
        <div className="tabs" role="tablist">
          {(['condition', 'solution', 'check', 'review'] as const).map((value) => (
            <button key={value} className="tab" role="tab" aria-selected={tab === value} onClick={() => setTab(value)}>
              {{ condition: 'Условие', solution: 'Моё решение', check: 'Проверка', review: 'Разбор' }[value]}
            </button>
          ))}
        </div>
        {tab === 'condition' && <div className="tab-panel"><MarkdownView source={markdown} />
          <h3>Файлы лабораторной</h3>
          {content.files.map((file) => (
            <div className="lab-file-row" key={file.path}>
              <span className="lab-file-name">{file.name}</span>
              <a className="btn" href={`/content/modules/${moduleId}/lab/${file.path}`} download={file.name}>Скачать</a>
            </div>
          ))}
        </div>}
        {tab === 'solution' && <div className="tab-panel">
          <label className="field-label">Отчёт</label>
          <textarea className="field" value={report} onChange={(e) => { setReport(e.target.value); saveDraft({ report: e.target.value }); }} />
          <label className="field-label">Вывод python -m …</label>
          <textarea className="field" value={stdout} onChange={(e) => { setStdout(e.target.value); saveDraft({ stdout: e.target.value }); }} />
          {content.rubric.map((item, index) => (
            <label className="rubric-item" key={index}>
              <input type="checkbox" checked={rubric.includes(index)} onChange={(e) => {
                const next = e.target.checked ? [...rubric, index] : rubric.filter((value) => value !== index);
                setRubric(next); saveDraft({ rubric: next });
              }} />
              <span>{item}</span>
            </label>
          ))}
        </div>}
        {tab === 'check' && <div className="tab-panel">
          <button className="btn primary" type="button" onClick={check}>Проверить</button>
          {results && <ul className="check-list">{results.map((row) => <li key={row}>{row}</li>)}</ul>}
          {state.completedIds.has(itemId) && <div className="feedback ok">Лабораторная пройдена</div>}
          {!state.completedIds.has(itemId) && results && results[results.length - 1] === 'Все условия выполнены' && (
            <button className="btn primary" type="button"
              onClick={() => state.saveLabCompletion(itemId, state.course?.courseVersion ?? '', report, stdout)}>
              Завершить лабораторную
            </button>
          )}
        </div>}
        {tab === 'review' && <div className="tab-panel">
          <p>Эталонное решение открывается отдельно от проверки.</p>
          <a className="btn" href={`/content/modules/${moduleId}/lab/${content.referencePath}`} target="_blank" rel="noopener noreferrer">Открыть эталон</a>
        </div>}
        <NotePanel itemId={itemId} content={state.notesByItem.get(itemId) ?? ''} bookmarked={state.bookmarkedIds.has(itemId)}
          onNote={(value) => state.saveNote(itemId, value)} onBookmark={() => state.toggleBookmark(itemId)} />
      </div>
    </div>
  );
}

export default function ItemPage() {
  const { item, content, markdown, failed, moduleId, itemId } = useItem();
  if (failed) return <div className="panel"><h1>Ошибка</h1><p>{failed}</p></div>;
  if (!item || !content) return <Loading />;
  if (content.kind === 'lesson') return <LessonView itemId={itemId} moduleId={moduleId} content={content} markdown={markdown} />;
  if (content.kind === 'test') return <TestView itemId={itemId} moduleId={moduleId} content={content} />;
  return <LabView itemId={itemId} moduleId={moduleId} content={content} markdown={markdown} />;
}

