import { useEffect, useState } from 'react';
import styles from './AppLayout.module.css';
import type { Language, TFunction } from '../../i18n/translations';
import AppLayoutNavbar from './AppLayoutNavbar';
import Dashboard from '../dashboard';
import Agenda from '../agenda';
import Settings from '../settings';
import Admin from '../admin';
import { resolveUserRole } from '../../api/apiUsers';

type AppView = 'dashboard' | 'agenda' | 'settings' | 'admin';
type UserRole = 'owner' | 'staff' | 'admin';

type AppLayoutProps = {
  onLogout: () => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  t: TFunction;
};

const AppLayout = ({ onLogout, language, onLanguageChange, t }: AppLayoutProps) => {
  const [activeView, setActiveView] = useState<AppView>(() => {
    const stored = localStorage.getItem('userRole');
    return stored === 'admin' ? 'admin' : 'dashboard';
  });
  const [userRole, setUserRole] = useState<UserRole>(() => {
    const stored = localStorage.getItem('userRole');
    if (stored === 'admin') {
      return 'admin';
    }
    return 'owner';
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeView]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
    if (!token) {
      return;
    }

    let isActive = true;
    const loadRole = async () => {
      try {
        const role = await resolveUserRole();
        if (!isActive) {
          return;
        }
        setUserRole(role);
        localStorage.setItem('userRole', role);
      } catch {
        if (!isActive) {
          return;
        }
        setUserRole('owner');
      }
    };

    loadRole();
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (userRole === 'admin' && activeView !== 'admin') {
      setActiveView('admin');
    } else if (userRole !== 'admin' && activeView === 'admin') {
      setActiveView('dashboard');
    }
  }, [activeView, userRole]);

  const renderView = () => {
    if (userRole === 'admin') {
      return <Admin t={t} role={userRole} />;
    }
    if (activeView === 'dashboard') {
      return <Dashboard t={t} onOpenAgenda={() => setActiveView('agenda')} />;
    }
    if (activeView === 'agenda') {
      return <Agenda t={t} />;
    }
    if (activeView === 'settings') {
      return <Settings t={t} role={userRole} />;
    }
    return <Dashboard t={t} onOpenAgenda={() => setActiveView('agenda')} />;
  };

  return (
    <div className={styles.shell}>
      <AppLayoutNavbar
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={onLogout}
        userRole={userRole}
        language={language}
        onLanguageChange={onLanguageChange}
        t={t}
      />
      <main className={styles.main}>
        {renderView()}
      </main>
    </div>
  );
};

export default AppLayout;
