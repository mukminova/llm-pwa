import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState, diagnosticsResult } from '../state';
import { loadDiagnostics } from '../content';
import { Loading } from '../components';
import type { Diagnostics, DiagnosticsResult } from '../domain/types';

export default function DiagnosticsPage() {
  const state = useAppState();
  const navigate = useNavigate();
  const [content, setContent] = useState<Diagnostics | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const result = diagnosticsResult(state.settingsByKey);

  useEffect(() => {
    loadDiagnostics().then(setContent).catch(() => setContent(null));
  }, []);

  if (!content) return <Loading />;

  const submit = async () => {
    const scores: Record<string, { correct: number; total: number }> = {};
    for (const group of content.groups) {
      let correct = 0;
      group.questions.forEach((question, index) => {
        if (answers[`${group.id}:${index}`] === question.correctIndex) correct++;
      });
      scores[group.id] = { correct, total: group.questions.length };
    }
    await state.setSetting('diagnostics', { skipped: false, scores, submittedAt: Date.now() } satisfies DiagnosticsResult);
  };

  const skip = async () => {
    await state.setSetting('diagnostics', { skipped: true, submittedAt: Date.now() } satisfies DiagnosticsResult);
    navigate('/course');
  };

  const body = !result ? (
    <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      {content.groups.map((group) => (
        <section key={group.id}>
          <h2>{group.title}</h2>
          {group.questions.map((question, qIndex) => (
            <section className="question-block" key={qIndex}>
              <div className="question-label">Вопрос {qIndex + 1} из 3</div>
              <p>{question.prompt}</p>
              {question.options.map((option, index) => (
                <label className="option" key={index}>
                  <input type="radio" name={`${group.id}:${qIndex}`} value={index}
                    checked={answers[`${group.id}:${qIndex}`] === index}
                    onChange={() => setAnswers((prev) => ({ ...prev, [`${group.id}:${qIndex}`]: index }))} />
                  <span>{option.text}</span>
                </label>
              ))}
            </section>
          ))}
        </section>
      ))}
      <button className="btn primary" type="submit">Показать разбор</button>
    </form>
  ) : result.skipped ? (
    <>
      <div className="notice">Вы пропустили диагностику. Пройти её можно в любой момент.</div>
      <button className="btn primary" type="button" onClick={() => state.deleteSetting('diagnostics')}>Пройти входной тест</button>
    </>
  ) : (
    <>
      <ul className="check-list">
        {content.groups.map((group) => {
          const score = result.scores?.[group.id];
          const correct = score?.correct ?? 0;
          const total = group.questions.length;
          const ok = score ? correct / total >= 2 / 3 : false;
          return (
            <li key={group.id}>
              <span><strong>{group.title}:</strong> {correct} из {total} — {ok ? 'можно читать сокращённо' : 'рекомендуется подготовка'}</span>
              <div className="muted">{content.guidance[group.id]}</div>
            </li>
          );
        })}
      </ul>
      <button className="btn" type="button" onClick={() => state.deleteSetting('diagnostics')}>Пройти заново</button>
    </>
  );

  return (
    <div className="panel">
      <h1>{content.title}</h1>
      <p>{content.description}</p>
      {body}
      <p className="muted"><button className="btn" type="button" onClick={skip}>Пропустить диагностику</button></p>
    </div>
  );
}

