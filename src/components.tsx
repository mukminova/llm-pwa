import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { renderMarkdown } from './domain/markdown';
import { itemState, type ItemState } from './domain/progress';
import type { Attempt, Completion, Draft } from './domain/types';

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="progress">
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function StatusIcon({ state }: { state: ItemState }) {
  if (state === 'done') {
    return (
      <svg className="status-icon" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="none" stroke="#2F7D4F" strokeWidth="2" />
        <path d="M6 10.2 L8.8 13 L14 7.4" fill="none" stroke="#2F7D4F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (state === 'in-progress') {
    return (
      <svg className="status-icon" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M17 10 A7 7 0 1 1 10 3" fill="none" stroke="#2D56C6" strokeWidth="2" strokeLinecap="round" />
        <path d="M17 5 v-3 h-3" fill="none" stroke="#2D56C6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg className="status-icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" stroke="#8C8C8C" strokeWidth="2" />
    </svg>
  );
}

export function itemStateFor(completion: Completion | undefined, attempts: Attempt[] | undefined, draft: Draft | undefined): ItemState {
  return itemState(completion, attempts, draft);
}

export function StatusBadge({ state, done, total }: { state: ItemState; done: number; total: number }) {
  const css = state === 'done' ? 'done' : state === 'in-progress' ? 'active' : 'new';
  const label = state === 'done' ? 'Пройден' : state === 'in-progress' ? `В процессе · ${done} из ${total}` : 'Не начат';
  return (
    <span className={`status ${css}`}>
      <StatusIcon state={state} />
      <span>{label}</span>
    </span>
  );
}

export function MarkdownView({ source }: { source: string }) {
  return <div className="markdown" dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }} />;
}

export function Breadcrumb({ parts }: { parts: { label: string; href: string }[] }) {
  return (
    <p className="breadcrumb">
      {parts.map((part, index) => (
        <span key={part.href}>
          {index > 0 && <span> / </span>}
          {index === parts.length - 1 ? part.label : <Link to={part.href}>{part.label}</Link>}
        </span>
      ))}
    </p>
  );
}

export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.append(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <figure className="codeblock">
      <figcaption>
        <span>{label}</span>
        <button className="btn" type="button" onClick={copy} aria-label="Скопировать код" style={{ minHeight: 44 }}>
          {copied ? 'Скопировано' : 'Копировать'}
        </button>
      </figcaption>
      <pre><code>{code}</code></pre>
    </figure>
  );
}

export function NotePanel({ itemId, content, bookmarked, onNote, onBookmark }: {
  itemId: string;
  content: string;
  bookmarked: boolean;
  onNote: (value: string) => void;
  onBookmark: () => void;
}) {
  const [saveError, setSaveError] = useState(false);
  const [saveErrorText, setSaveErrorText] = useState('');
  const [draftValue, setDraftValue] = useState(content);

  const save = async (value: string) => {
    setDraftValue(value);
    try {
      await onNote(value);
      setSaveError(false);
    } catch (reason) {
      setSaveError(true);
      setSaveErrorText(reason instanceof DOMException && reason.name === 'QuotaExceededError'
        ? 'Превышена квота хранилища. Текст остался на экране.'
        : 'Не удалось сохранить заметку. Текст остался на экране.');
    }
  };

  const download = () => {
    const blob = new Blob([draftValue], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `заметка-${itemId}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="note-panel" data-item={itemId}>
      <div className="note-panel-head">
        <h3>Заметка и закладка</h3>
        <button className="btn" type="button" onClick={onBookmark} aria-pressed={bookmarked}>
          {bookmarked ? 'Убрать из закладок' : 'Добавить в закладки'}
        </button>
      </div>
      <textarea
        className="field note-area"
        value={draftValue}
        placeholder="Личная заметка к этому элементу"
        onChange={(event) => setDraftValue(event.currentTarget.value)}
        onBlur={(event) => void save(event.currentTarget.value)}
      />
      {saveError && (
        <div className="feedback err">
          {saveErrorText}
          <div className="data-actions">
            <button className="btn" type="button" onClick={() => void save(draftValue)}>Повторить</button>
            <button className="btn" type="button" onClick={download}>Скачать текст</button>
          </div>
        </div>
      )}
    </section>
  );
}

export function Loading({ children }: { children?: ReactNode }) {
  return <div className="panel"><p className="muted">{children ?? 'Загрузка…'}</p></div>;
}

