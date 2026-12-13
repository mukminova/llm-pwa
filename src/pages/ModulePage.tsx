import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppState } from '../state';
import { loadModuleMeta } from '../content';
import { itemState, moduleProgress, requiredItems } from '../domain/progress';
import { ProgressBar, StatusIcon } from '../components';
import { formatWeeks } from '../format';
import type { ModuleMeta } from '../domain/types';

export default function ModulePage() {
  const { moduleId = '' } = useParams();
  const state = useAppState();
  const [meta, setMeta] = useState<ModuleMeta | null>(null);

  useEffect(() => {
    let active = true;
    loadModuleMeta(moduleId).then((value) => { if (active) setMeta(value); }).catch(() => {});
    return () => { active = false; };
  }, [moduleId]);

  if (state.loading || !state.course) return <div className="panel"><p className="muted">Загрузка…</p></div>;
  const module = state.course.modules.find((m) => m.id === moduleId);
  if (!module) return <div className="panel"><h1>Модуль не найден</h1><p><Link to="/course">Вернуться к каталогу</Link></p></div>;

  if (!module.published) {
    return (
      <div className="module-page"><div className="module-head">
        <div className="crumbline"><Link to="/course">Курс</Link></div>
        <h1 className="module-title">{module.title}</h1>
        <span className="module-meta">{formatWeeks(module.weeks)}</span>
        <div className="notice">Модуль в подготовке.</div>
        <p><Link to="/course">Вернуться к каталогу</Link></p>
      </div></div>
    );
  }

  const progress = moduleProgress(module, state.completedIds);
  const required = requiredItems(module);
  const firstNotDone = required.find((item) => !state.completedIds.has(item.id));

  return (
    <div className="module-page">
      <div className="module-head">
        <div className="crumbline"><Link to="/course">Курс</Link></div>
        <h1 className="module-title">{module.title}</h1>
        <span className="module-meta">{formatWeeks(module.weeks)} · {module.minutes / 60} ч</span>
        <div className="module-progress">
          <span>{progress.done} из {progress.total} · {progress.percent} %</span>
          <ProgressBar value={progress.done} max={progress.total} label={`Прогресс модуля ${module.id}`} />
        </div>
      </div>
      <ul className="items-list wrap">
        {module.items.map((item, index) => {
          const current = firstNotDone ? item.id === firstNotDone.id : false;
          const itemStateValue = itemState(
            state.completionByItem.get(item.id),
            state.attemptsByItem.get(item.id),
            state.draftsByItem.get(item.id),
          );
          const label = itemStateValue === 'done' ? 'Выполнено' : itemStateValue === 'in-progress' ? 'В работе' : 'Не начато';
          return (
            <li key={item.id}>
              <Link className={`item-row${current ? ' current' : ''}`} to={`/modules/${module.id}/items/${item.id}`}>
                <span className="item-num">{index + 1}</span>
                <span className="item-name">{item.title}</span>
                <span className="item-status"><StatusIcon state={itemStateValue} /><span>{label}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
      {meta && (
        <div className="module-extra wrap">
          <section className="module-section"><h2>Словарь</h2>
            <dl className="glossary">{meta.glossary.map((entry) => (
              <div key={entry.term}><dt>{entry.term}</dt><dd>{entry.definition}</dd></div>
            ))}</dl>
          </section>
          <section className="module-section"><h2>Первоисточники</h2>
            <ul className="sources">{meta.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
                <span className="muted"> — {source.section}: {source.note}</span>
              </li>
            ))}</ul>
          </section>
          <section className="module-section"><h2>Команды запуска</h2>
            {meta.commands.macos && <><p>macOS:</p><pre className="cmd"><code>{meta.commands.macos}</code></pre></>}
            {meta.commands.linux && <><p>Linux:</p><pre className="cmd"><code>{meta.commands.linux}</code></pre></>}
          </section>
          <section className="module-section"><h2>Ограничения по ресурсам</h2><p>{meta.resourceLimits}</p></section>
        </div>
      )}
    </div>
  );
}

