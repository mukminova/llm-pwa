import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useAppState } from './state';
import CoursePage from './pages/CoursePage';
import ModulePage from './pages/ModulePage';
import ItemPage from './pages/ItemPage';
import DiagnosticsPage from './pages/DiagnosticsPage';
import { AboutPage, GuidePage, NotFoundPage, PracticePage, ProgressPage, SettingsPage } from './pages/OtherPages';
import SimulatorsPage from './pages/SimulatorsPage';
import PortfolioPage from './pages/PortfolioPage';

function Nav() {
  const links = [
    ['/course', 'Курс'],
    ['/practice', 'Практика'],
    ['/progress', 'Прогресс'],
    ['/settings', 'Настройки'],
    ['/simulators', 'Симуляторы'],
    ['/portfolio', 'Портфолио'],
  ];
  return (
    <header className="topnav">
      <nav className="wrap topnav-inner" aria-label="Основная навигация">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/course'}>{label}</NavLink>
        ))}
      </nav>
    </header>
  );
}

function PwaBanner() {
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  if (needRefresh) {
    return (
      <div className="pwa-banner">
        <span>Доступна новая версия. Черновики сохраняются автоматически.</span>
        <button className="btn" type="button" onClick={() => updateServiceWorker(true)}>Обновить</button>
      </div>
    );
  }
  if (offlineReady) {
    return (
      <div className="pwa-banner">
        <span>Приложение готово к работе без сети.</span>
        <button className="btn" type="button" onClick={() => setOfflineReady(false)}>Понятно</button>
      </div>
    );
  }
  return null;
}

export default function App() {
  const location = useLocation();
  const { error } = useAppState();
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  useEffect(() => {
    const match = location.pathname.match(/^\/modules\/(\d+)\/items\/(.+)$/);
    if (match) {
      const saved = sessionStorage.getItem(`scroll:${match[1]}:${match[2]}`);
      window.scrollTo(0, saved ? Number(saved) : 0);
    } else if (location.pathname === '/course') {
      window.scrollTo(0, Number(sessionStorage.getItem('courseScroll') ?? 0));
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      if (location.pathname === '/course') {
        sessionStorage.setItem('courseScroll', String(window.scrollY));
      } else {
        const match = location.pathname.match(/^\/modules\/(\d+)\/items\/(.+)$/);
        if (match) sessionStorage.setItem(`scroll:${match[1]}:${match[2]}`, String(window.scrollY));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  if (error) {
    return (
      <div className="panel">
        <h1>Не удалось запустить приложение</h1>
        <p>{error}</p>
        <p>Запустите <code>npm run dev</code> и откройте указанный адрес.</p>
      </div>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">К содержанию</a>
      <Nav />
      <PwaBanner />
      {isOffline && (
        <div className="pwa-banner">
          <span>Вы офлайн. Черновики сохраняются локально; доступны загруженные офлайн-модули.</span>
        </div>
      )}
      <main id="main">
        <Routes>
          <Route path="/" element={<CoursePage />} />
          <Route path="/course" element={<CoursePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/diagnostics" element={<DiagnosticsPage />} />
          <Route path="/modules/:moduleId" element={<ModulePage />} />
          <Route path="/modules/:moduleId/items/:itemId" element={<ItemPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/simulators" element={<SimulatorsPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}

