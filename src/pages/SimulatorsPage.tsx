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
  const scores = Q.map((q) => K.map((k, j) => {
    const score = q.reduce((sum, qi, i) => sum + qi * k[i], 0) / scale;
    return causal && j > Q.indexOf(q) ? Number.NEGATIVE_INFINITY : score;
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
  const [third, setThird] = useState(1);

  const parsed = logits.split(',').map((value) => Number(value.trim())).filter((value) => Number.isFinite(value));
  const probs = parsed.length ? softmax(parsed) : [];
  const Q = [[1], [2], [third]];
  const K = [[1], [2], [1]];
  const V = [[2], [4], [8]];
  const attn = attention(Q, K, V, causal);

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
        <h2>Attention</h2>
        <p>Q = K = [[1],[2],[{third}]], V = [[2],[4],[8]]. Меняйте третий токен и маску.</p>
        <label className="check-option" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={causal} onChange={(event) => setCausal(event.target.checked)} />
          Causal-маска
        </label>
        <label className="field-label">Третий токен</label>
        <input className="field" type="number" value={third} onChange={(event) => setThird(Number(event.target.value))} />
        <p className="muted">Вторая строка выходов: {attn.output[1]?.[0].toFixed(4)}</p>
        <p className="muted">Вес будущей позиции: {attn.weights[1]?.[2].toFixed(4)}</p>
      </section>
    </div>
  );
}

