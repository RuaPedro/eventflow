import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Home from './pages/home/Home';
import Login from './pages/login/Login';
import AppLayout from './pages/app_layout/AppLayout';
import NewCustomer from './pages/register/NewCustomer';
import { createTranslator, type Language } from './i18n/translations';

const getStoredToken = () => localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');

const normalizePath = (path: string) => {
  if (path === '/login' || path === '/app' || path === '/register') {
    return path;
  }
  return '/';
};

const getStoredLanguage = (): Language => {
  const stored = localStorage.getItem('language');
  return stored === 'en' ? 'en' : 'es';
};

function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const [selectedPlan, setSelectedPlan] = useState<string>(() => {
    const stored = sessionStorage.getItem('selectedPlan');
    return stored || 'free';
  });
  const [language, setLanguage] = useState<Language>(() => getStoredLanguage());

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = useMemo(() => createTranslator(language), [language]);

  const navigate = (nextPath: string) => {
    const normalized = normalizePath(nextPath);
    if (normalized === path) {
      return;
    }
    window.history.pushState({}, '', normalized);
    setPath(normalized);
  };

  useEffect(() => {
    const handlePop = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    if (path === '/app' && !getStoredToken()) {
      navigate('/login');
    }
  }, [path]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    sessionStorage.removeItem('accessToken');
    navigate('/');
  };

  if (path === '/login') {
    return (
      <Login
        onSuccess={() => navigate('/app')}
        onBack={() => navigate('/')}
        language={language}
        onLanguageChange={setLanguage}
        t={t}
      />
    );
  }

  if (path === '/register') {
    return (
      <NewCustomer
        planType={selectedPlan}
        onBack={() => navigate('/')}
        onLogin={() => navigate('/login')}
        language={language}
        onLanguageChange={setLanguage}
        t={t}
      />
    );
  }

  if (path === '/app') {
    return (
      <AppLayout
        onLogout={handleLogout}
        language={language}
        onLanguageChange={setLanguage}
        t={t}
      />
    );
  }

  return (
    <Home
      onLogin={() => navigate('/login')}
      onSelectPlan={(plan) => {
        sessionStorage.setItem('selectedPlan', plan);
        setSelectedPlan(plan);
        navigate('/register');
      }}
      language={language}
      onLanguageChange={setLanguage}
      t={t}
    />
  );
}

export default App;
