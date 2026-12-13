import { useState } from 'react';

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
  const [q3, setQ3] = useState(1);
  const [k3, setK3] = useState(1);
  const [v3, setV3] = useState(8);
  const [prediction, setPrediction] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [tp, setTp] = useState(6);
  const [fp, setFp] = useState(4);
  const [fn, setFn] = useState(6);

  const parsed = logits.split(',').map((value) => Number(value.trim())).filter((value) => Number.isFinite(value));
  const probs = parsed.length ? softmax(parsed) : [];

  const Q = [[1], [2], [q3]];
  const K = [[1], [2], [k3]];
  const V = [[2], [4], [v3]];
  const attn = attention(Q, K, V, causal);
  const secondRow = attn.output[1]?.[0];
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const f1 = 2 * precision * recall / (precision + recall);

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
          <label className="field-label">q₃<input className="field" type="number" value={q3} onChange={(event) => { setQ3(Number(event.target.value)); setShowAnswer(false); }} /></label>
          <label className="field-label">k₃<input className="field" type="number" value={k3} onChange={(event) => { setK3(Number(event.target.value)); setShowAnswer(false); }} /></label>
          <label className="field-label">v₃<input className="field" type="number" value={v3} onChange={(event) => { setV3(Number(event.target.value)); setShowAnswer(false); }} /></label>
        </div>
        <label className="field-label">Ваш прогноз второй строки</label>
        <input className="field" value={prediction} onChange={(event) => setPrediction(event.target.value)} placeholder="например, 3.7616" />
        <button className="btn primary" type="button" onClick={() => setShowAnswer(true)}>Показать ответ</button>
        {showAnswer && (
          <div className="walkthrough">
            <p>Вторая строка скоров: [{attn.scores[1].map((value) => (value === Number.NEGATIVE_INFINITY ? '−∞' : value.toFixed(2))).join(', ')}]</p>
            <p>Веса: [{attn.weights[1].map((value) => value.toFixed(4)).join(', ')}]</p>
            <p>Выход второй строки: {secondRow.toFixed(4)}. Ваш прогноз: {prediction || '—'}.</p>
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
    </div>
  );
}

