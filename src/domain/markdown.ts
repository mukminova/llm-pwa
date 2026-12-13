import katex from 'katex';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderMath(source: string): string {
  try {
    return katex.renderToString(source, { throwOnError: false });
  } catch {
    return escapeHtml(source);
  }
}

const PY_KEYWORDS = ['def', 'return', 'import', 'from', 'for', 'while', 'if', 'elif', 'else',
  'class', 'with', 'as', 'yield', 'lambda', 'try', 'except', 'finally', 'pass', 'break',
  'continue', 'raise', 'in', 'not', 'and', 'or', 'None', 'True', 'False', 'is', 'print'];

function highlight(code: string, lang: string): string {
  let s = escapeHtml(code);
  const tokens: string[] = [];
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
  return s.replace(/\u0000(\d+)\u0000/g, (_, index) => tokens[Number(index)]);
}

function codeBlock(code: string, lang: string): string {
  return `<figure class="codeblock"><figcaption>${escapeHtml(lang || 'code')}</figcaption>` +
    `<pre><code>${highlight(code, lang)}</code></pre></figure>`;
}

function inline(text: string): string {
  let s = escapeHtml(text);
  const tokens: string[] = [];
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
  return s.replace(/\u0000(\d+)\u0000/g, (_, index) => tokens[Number(index)]);
}

export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let i = 0;
  let headingIndex = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    const fence = line.match(/^```\s*(.*)$/);
    if (fence) {
      const lang = fence[1].trim();
      const code: string[] = [];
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
      const math: string[] = [];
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
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    if (!trimmed) {
      i++;
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\$\$|>|- |\* |\+ |\d+\. )/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

