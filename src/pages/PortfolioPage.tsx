import { useAppState } from '../state';
import { requiredItems } from '../domain/progress';

const MILESTONES = [
  { module: '05', title: 'Этап 1 — основы и классический ML', questions: [
    'Почему accuracy обманчива при сильном дисбалансе классов?',
    'Как утечка данных завышает оценку и как её избежать?',
  ]},
  { module: '10', title: 'Этап 2 — механика моделей', questions: [
    'Почему одинаковая perplexity не гарантирует одинаковое качество ответов?',
    'Как causal-маска и KV-кеш влияют на генерацию?',
  ]},
  { module: '15', title: 'Этап 3 — прикладные системы', questions: [
    'Когда достаточно фиксированного процесса без агента?',
    'Зачем нужен контракт вызова инструмента и лимит шагов?',
  ]},
  { module: '20', title: 'Защита проекта', questions: [
    'Чем зачёт за исследование отличается от готовности системы к релизу?',
    'Какие доли в отчёте вы привели с числителем и знаменателем?',
  ]},
];

export default function PortfolioPage() {
  const state = useAppState();
  if (state.loading || !state.course) return <div className="panel"><p className="muted">Загрузка…</p></div>;

  const rows = MILESTONES.map((milestone) => {
    const module = state.course!.modules.find((m) => m.id === milestone.module);
    if (!module) return null;
    const done = requiredItems(module).every((item) => state.completedIds.has(item.id));
    if (!done) return null;
    return (
      <section className="module-section" key={milestone.module}>
        <h2>{milestone.title}</h2>
        <p className="muted">Модуль {milestone.module} завершён.</p>
        <h3>Вопросы для самозащиты</h3>
        <ul className="check-list">
          {milestone.questions.map((question) => <li key={question}>{question}</li>)}
        </ul>
      </section>
    );
  }).filter(Boolean);

  return (
    <div className="panel">
      <h1>Портфолио</h1>
      <p>Результаты появляются после завершения модулей 05, 10, 15 и 20.</p>
      {rows.length ? rows : <p className="empty-state">Пока нет завершённых этапов. Завершите модуль 05, 10, 15 или 20.</p>}
    </div>
  );
}

