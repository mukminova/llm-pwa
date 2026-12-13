import { useEffect, useState } from 'react';

function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exp = values.map((value) => Math.exp(value - max));
  const sum = exp.reduce((acc, value) => acc + value, 0);
  return exp.map((value) => value / sum);
}

function attention(Q: number[][], K: number[][], V: number[][], causal: boolean) {
  const d = K[0].length;
  const scale = Math.sqrt(d);
  const scores = Q.map((q, qi) => K.map((k, j) => {
    const score = q.reduce((sum, qiValue, i) => sum + qiValue * k[i], 0) / scale;
    return causal && j > qi ? Number.NEGATIVE_INFINITY : score;
  }));
  const weights = scores.map((row) => {
    const exp = row.map((value) => Math.exp(value));
    const total = exp.reduce((acc, value) => acc + value, 0);
    return exp.map((value) => value / total);
  });
  const output = Q.map((_, i) => V[0].map((_, k) => weights[i].reduce((sum, w, j) => sum + w * V[j][k], 0)));
  return { scores, weights, output };
}

export default function SimulatorsPage() {
  const [logits, setLogits] = useState('1, 2, 3');
  const [causal, setCausal] = useState(true);
  const [q3, setQ3] = useState('1');
  const [k3, setK3] = useState('1');
  const [v3, setV3] = useState('8');
  const [prediction, setPrediction] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setPrediction(localStorage.getItem('attention-prediction') ?? '');
  }, []);
  const [tp, setTp] = useState(6);
  const [fp, setFp] = useState(4);
  const [fn, setFn] = useState(6);
  const [rankOrder, setRankOrder] = useState(['A', 'B', 'C']);
  const [rankPrediction, setRankPrediction] = useState('');
  const [rankShow, setRankShow] = useState(false);

  const parsed = logits.split(',').map((value) => Number(value.trim())).filter((value) => Number.isFinite(value));
  const probs = parsed.length ? softmax(parsed) : [];

  const q3n = Number(q3);
  const k3n = Number(k3);
  const v3n = Number(v3);
  const inputsValid = [q3, k3, v3].every((value) => value.trim() !== '' && Number.isFinite(Number(value)));
  const Q = [[1], [2], [q3n]];
  const K = [[1], [2], [k3n]];
  const V = [[2], [4], [v3n]];
  const attn = attention(Q, K, V, causal);
  const secondRow = attn.output[1]?.[0];
  const predictionNumber = Number(prediction);
  const predictionCorrect = prediction.trim() !== '' && Number.isFinite(predictionNumber) && Math.abs(predictionNumber - secondRow) < 0.01;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? 2 * precision * recall / (precision + recall) : 0;
  const relevant = new Set(['B', 'D']);
  const top3 = rankOrder.slice(0, 3);
  const recallAt3 = relevant.size > 0 ? top3.filter((doc) => relevant.has(doc)).length / relevant.size : 0;
  const mrr = Math.max(0, ...rankOrder.map((doc, index) => (relevant.has(doc) ? 1 / (index + 1) : 0)));
  const rankPredictionNumber = Number(rankPrediction);

  return (
    <div className="panel">
      <h1>Симуляторы</h1>

      <section className="module-section">
        <h2>Softmax</h2>
        <label className="field-label">Логиты через запятую</label>
        <input className="field" value={logits} onChange={(event) => setLogits(event.target.value)} />
        <ul className="check-list">
          {probs.map((probability, index) => (
            <li key={index}>
              <span>Класс {index + 1}</span>
              <span style={{ width: '100%' }}>
                <div className="progress-track" style={{ height: 12 }}>
                  <div className="progress-fill" style={{ width: `${(probability * 100).toFixed(1)}%` }} />
                </div>
                {probability.toFixed(3)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="module-section">
        <h2>Attention: вычислите вторую строку</h2>
        <p>Q = [[1],[2],[q₃]], K = [[1],[2],[k₃]], V = [[2],[4],[v₃]], d = 1.</p>
        <label className="check-option" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={causal} onChange={(event) => setCausal(event.target.checked)} />
          Causal-маска
        </label>
        <div className="data-actions">
          <label className="field-label">q₃<input className="field" value={q3} onChange={(event) => { setQ3(event.target.value); setShowAnswer(false); }} /></label>
          <label className="field-label">k₃<input className="field" value={k3} onChange={(event) => { setK3(event.target.value); setShowAnswer(false); }} /></label>
          <label className="field-label">v₃<input className="field" value={v3} onChange={(event) => { setV3(event.target.value); setShowAnswer(false); }} /></label>
        </div>
        {!inputsValid && <p className="feedback err">Введите числа в поля q₃, k₃ и v₃.</p>}
        <label className="field-label">Ваш прогноз второй строки</label>
        <input className="field" value={prediction} onChange={(event) => { setPrediction(event.target.value); localStorage.setItem('attention-prediction', event.target.value); }} placeholder="например, 3.7616" />
        <button className="btn primary" type="button" onClick={() => setShowAnswer(true)}>Показать ответ</button>
        {showAnswer && (
          <div className="walkthrough">
            <p>Вторая строка скоров: [{attn.scores[1].map((value) => (value === Number.NEGATIVE_INFINITY ? '−∞' : value.toFixed(2))).join(', ')}]</p>
            <p>Веса: [{attn.weights[1].map((value) => value.toFixed(4)).join(', ')}]</p>
            <p>Выход второй строки: {inputsValid ? secondRow.toFixed(4) : '—'}. Ваш прогноз: {prediction || '—'} {prediction.trim() ? (predictionCorrect ? '— верно' : '— неверно') : ''}.</p>
            <p>Разбор: causal-маска обнуляет вес будущей позиции, поэтому v₃ не влияет на второй выход. Softmax берётся по строке (по ключам).</p>
          </div>
        )}
      </section>

      <section className="module-section">
        <h2>Тренажёр метрик</h2>
        <div className="data-actions">
          <label className="field-label">TP<input className="field" type="number" value={tp} onChange={(event) => setTp(Number(event.target.value))} /></label>
          <label className="field-label">FP<input className="field" type="number" value={fp} onChange={(event) => setFp(Number(event.target.value))} /></label>
          <label className="field-label">FN<input className="field" type="number" value={fn} onChange={(event) => setFn(Number(event.target.value))} /></label>
        </div>
        <p>Precision: {precision.toFixed(3)} · Recall: {recall.toFixed(3)} · F1: {f1.toFixed(3)}</p>
      </section>

      <section className="module-section">
        <h2>Тренажёр выдачи</h2>
        <p>Релевантные документы: B и D. Переставьте выдачу и предскажите Recall@3 и MRR.</p>
        <div className="data-actions">
          {rankOrder.map((doc, index) => (
            <span key={doc} className="day-picker">
              <span>{index + 1}. {doc}</span>
              <button className="btn" type="button" disabled={index === 0} onClick={() => {
                const next = [...rankOrder];
                [next[index - 1], next[index]] = [next[index], next[index - 1]];
                setRankOrder(next);
                setRankShow(false);
              }}>↑</button>
              <button className="btn" type="button" disabled={index === rankOrder.length - 1} onClick={() => {
                const next = [...rankOrder];
                [next[index], next[index + 1]] = [next[index + 1], next[index]];
                setRankOrder(next);
                setRankShow(false);
              }}>↓</button>
            </span>
          ))}
        </div>
        <label className="field-label">Прогноз Recall@3</label>
        <input className="field" value={rankPrediction} onChange={(event) => setRankPrediction(event.target.value)} placeholder="например, 0.5" />
        <button className="btn primary" type="button" onClick={() => setRankShow(true)}>Показать расчёт</button>
        {rankShow && (
          <p className="muted">
            Recall@3 = {recallAt3.toFixed(2)} · MRR = {mrr.toFixed(2)}.
            Ваш прогноз Recall@3: {rankPrediction || '—'}
            {rankPrediction.trim() && Number.isFinite(rankPredictionNumber)
              ? (Math.abs(rankPredictionNumber - recallAt3) < 0.01 ? ' — верно' : ' — неверно')
              : ''}.
          </p>
        )}
      </section>
    </div>
  );
}

