import { escapeHtml } from './utils.js';

const MATH_REPLACEMENTS = [
  [/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>'],
  [/\\sqrt\{([^{}]+)\}/g, '<span class="sqrt"><span>√</span><span>$1</span></span>'],
  [/\\sum/g, '∑'],
  [/\\prod/g, '∏'],
  [/\\infty/g, '∞'],
  [/\\times/g, '×'],
  [/\\cdot/g, '·'],
  [/\\leq?/g, '≤'],
  [/\\geq?/g, '≥'],
  [/\\neq/g, '≠'],
  [/\\approx/g, '≈'],
  [/\\ldots/g, '…'],
  [/\\dots/g, '…'],
  [/\\rightarrow/g, '→'],
  [/\\to/g, '→'],
  [/\\alpha/g, 'α'],
  [/\\beta/g, 'β'],
  [/\\gamma/g, 'γ'],
  [/\\delta/g, 'δ'],
  [/\\epsilon/g, 'ε'],
  [/\\theta/g, 'θ'],
  [/\\lambda/g, 'λ'],
  [/\\mu/g, 'μ'],
  [/\\pi/g, 'π'],
  [/\\sigma/g, 'σ'],
  [/\\eta/g, 'η'],
];

export function renderMath(source) {
  let s = escapeHtml(source);
  s = s.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>').replace(/\^(\w)/g, '<sup>$1</sup>');
  s = s.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>').replace(/_(\w)/g, '<sub>$1</sub>');
  for (const [re, replacement] of MATH_REPLACEMENTS) {
    s = s.replace(re, replacement);
  }
  return s;
}

const PY_KEYWORDS = ['def', 'return', 'import', 'from', 'for', 'while', 'if', 'elif', 'else',
  'class', 'with', 'as', 'yield', 'lambda', 'try', 'except', 'finally', 'pass', 'break',
  'continue', 'raise', 'in', 'not', 'and', 'or', 'None', 'True', 'False', 'is', 'print'];

function highlight(code, lang) {
  let s = escapeHtml(code);
  const tokens = [];
  if (lang === 'python' || lang === 'py') {
    s = s.replace(/(&quot;[^&]*&quot;|&#39;[^&]*&#39;|#.*)/g, (match) => {
      const cls = match.startsWith('#') ? 'tok-com' : 'tok-str';
      tokens.push(`<span class="${cls}">${match}</span>`);
      return `\u0000${tokens.length - 1}\u0000`;
    });
    const kw = new RegExp(`\\b(${PY_KEYWORDS.join('|')})\\b`, 'g');
    s = s.replace(kw, '<span class="tok-kw">$1</span>');
    s = s.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
  } else if (lang === 'json') {
    s = s.replace(/&quot;[^&]*&quot;/g, (match) => {
      tokens.push(`<span class="tok-str">${match}</span>`);
      return `\u0000${tokens.length - 1}\u0000`;
    });
    s = s.replace(/\b(true|false|null)\b/g, '<span class="tok-kw">$1</span>');
    s = s.replace(/\b(-?\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
  } else if (lang === 'bash' || lang === 'sh') {
    s = s.replace(/(#.*)/g, '<span class="tok-com">$1</span>');
  }
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
}

function codeBlock(code, lang) {
  const label = lang || 'code';
  const body = highlight(code, lang);
  const escaped = escapeHtml(code);
  return (
    `<figure class="codeblock"><figcaption>${escapeHtml(label)}` +
    `<button class="code-copy" type="button" data-action="copy-code" aria-label="Скопировать код">Копировать</button></figcaption>` +
    `<pre><code data-code="${escaped}">${body}</code></pre></figure>`
  );
}

function inline(text) {
  let s = escapeHtml(text);
  const tokens = [];
  s = s.replace(/`([^`]+)`/g, (_, code) => {
    tokens.push(`<code>${code}</code>`);
    return `\u0000${tokens.length - 1}\u0000`;
  });
  s = s.replace(/\$([^$]+)\$/g, (_, math) => {
    tokens.push(`<span class="math">${renderMath(math)}</span>`);
    return `\u0000${tokens.length - 1}\u0000`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
}

function isListStart(line, ordered) {
  return ordered ? /^\s*\d+\.\s+/.test(line) : /^\s*[-*+]\s+/.test(line);
}

function collectList(lines, start, ordered) {
  const items = [];
  let i = start;
  while (i < lines.length && isListStart(lines[i], ordered)) {
    const text = lines[i].replace(/^\s*(\d+\.|[-*+])\s+/, '');
    items.push(`<li>${inline(text)}</li>`);
    i++;
  }
  const tag = ordered ? 'ol' : 'ul';
  return { html: `<${tag}>${items.join('')}</${tag}>`, next: i };
}

export function renderMarkdown(source) {
  const lines = String(source).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let headingIndex = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    const fence = line.match(/^```\s*(.*)$/);
    if (fence) {
      const lang = fence[1].trim();
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        code.push(lines[i]);
        i++;
      }
      i++;
      out.push(codeBlock(code.join('\n'), lang));
      continue;
    }

    if (trimmed === '$$') {
      const math = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '$$') {
        math.push(lines[i]);
        i++;
      }
      i++;
      out.push(`<div class="math math-block">${renderMath(math.join(' '))}</div>`);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level} id="sec-${headingIndex++}">${inline(heading[2])}</h${level}>`);
      i++;
      continue;
    }

    if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(line)) {
      out.push('<hr>');
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`);
      continue;
    }

    if (isListStart(line, false)) {
      const result = collectList(lines, i, false);
      out.push(result.html);
      i = result.next;
      continue;
    }
    if (isListStart(line, true)) {
      const result = collectList(lines, i, true);
      out.push(result.html);
      i = result.next;
      continue;
    }

    if (!trimmed) {
      i++;
      continue;
    }

    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\$\$|>|- |\* |\+ |\d+\. )/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

