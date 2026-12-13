import { Link } from 'react-router-dom';
import { useAppState, diagnosticsResult } from '../state';
import { introArt, moduleArt } from '../art';
import { courseProgress, findNextIncomplete, itemState, moduleProgress, publishedCount, requiredItems } from '../domain/progress';
import { ProgressBar, StatusBadge } from '../components';
import { formatWeeks } from '../format';
import type { ModuleManifest } from '../domain/types';

function ModuleCard({ module }: { module: ModuleManifest }) {
  const state = useAppState();
  const required = requiredItems(module);
  const done = required.filter((item) => state.completedIds.has(item.id)).length;
  const progress = moduleProgress(module, state.completedIds);
  const anyActive = required.some((item) =>
    itemState(state.completionByItem.get(item.id), state.attemptsByItem.get(item.id), state.draftsByItem.get(item.id)) !== 'not-started');

  if (!module.published) {
    return (
      <div className="card">
        <div className="card-art" dangerouslySetInnerHTML={{ __html: moduleArt(module.number) }} />
        <h3 className="card-title">{module.title}</h3>
        <p className="card-subtitle">{module.subtitle}</p>
        <span className="card-meta">{formatWeeks(module.weeks)} · {module.minutes / 60} ч</span>
        <p className="card-subtitle">План: {module.items.slice(0, 3).map((item) => item.title).join(' · ')}</p>
        <div className="card-foot"><div className="card-status"><span className="status new"><span>В подготовке</span></span></div></div>
      </div>
    );
  }

  return (
    <Link className="card" to={`/modules/${module.id}`}>
      <div className="card-art" dangerouslySetInnerHTML={{ __html: moduleArt(module.number) }} />
      <h3 className="card-title">{module.title}</h3>
      <p className="card-subtitle">{module.subtitle}</p>
      <span className="card-meta">{formatWeeks(module.weeks)} · {module.minutes / 60} ч</span>
      <div className="card-foot">
        <div className="card-status">
          <StatusBadge state={done === required.length ? 'done' : anyActive ? 'in-progress' : 'not-started'} done={done} total={required.length} />
        </div>
        <div className="progress-track" aria-hidden="true"><div className="progress-fill" style={{ width: `${progress.percent}%` }} /></div>
      </div>
    </Link>
  );
}

export default function CoursePage() {
  const state = useAppState();
  if (state.loading || !state.course) return <div className="panel"><p className="muted">Загрузка…</p></div>;
  const total = courseProgress(state.course, state.completedIds);
  const published = publishedCount(state.course);
  const next = findNextIncomplete(state.course, state.completedIds);
  const diagnostics = diagnosticsResult(state.settingsByKey);
  const diagnosticsStatus = diagnostics
    ? (diagnostics.skipped ? 'Пропущен' : 'Пройден')
    : 'Доступно';

  const introCards = [
    { kind: 'about' as const, title: 'О курсе', subtitle: 'Зачем нужен путь от основ ML до эксплуатации LLM-системы', to: '/about', status: 'Доступно' },
    { kind: 'test' as const, title: 'Входной тест', subtitle: '12 вопросов: Python, математика, ML и системная инженерия', to: '/diagnostics', status: diagnosticsStatus },
    { kind: 'practice' as const, title: 'Как устроена практика', subtitle: 'Уроки, лабораторные, проверки и правила зачёта', to: '/guide', status: 'Доступно' },
  ];

  return (
    <>
      <div className="catalog-head wrap">
        <h1>Программа курса</h1>
        <div className="catalog-summary">
          <span>Пройдено {total.done} из {total.total} · {total.percent} %</span>
          <ProgressBar value={total.done} max={total.total} label="Общий прогресс курса" />
          {next ? (
            <Link className="primary-btn" to={`/modules/${next.moduleId}/items/${next.id}`}>
              {total.done === 0 ? 'Начать' : `Продолжить · ${next.title}`}
            </Link>
          ) : (
            <button className="primary-btn" type="button" disabled>Опубликованное пройдено</button>
          )}
        </div>
        <p className="catalog-note">Опубликовано {published} из {state.course.modules.length} модулей</p>
      </div>
      <div className="cards-grid wrap">
        {introCards.map((card) => (
          <Link className="card" key={card.kind} to={card.to}>
            <div className="card-art" dangerouslySetInnerHTML={{ __html: introArt(card.kind) }} />
            <h3 className="card-title">{card.title}</h3>
            <p className="card-subtitle">{card.subtitle}</p>
            <div className="card-foot"><div className="card-status">
              <span className={`status ${card.status === 'Пройден' ? 'done' : 'new'}`}><span>{card.status}</span></span>
            </div></div>
          </Link>
        ))}
        {state.course.modules.map((module) => <ModuleCard key={module.id} module={module} />)}
      </div>
    </>
  );
}

