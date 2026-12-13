import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppStateProvider } from './state';
import { db } from './db';
import App from './App';
import 'katex/dist/katex.min.css';
import './styles/global.css';

if (import.meta.env.DEV) {
  (window as unknown as { __LLM_PWA_DB__?: typeof db }).__LLM_PWA_DB__ = db;
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

