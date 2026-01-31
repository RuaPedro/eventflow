import styles from './AppLayoutNavbar.module.css';
import type { Language, TFunction } from '../../i18n/translations';
import LanguageToggle from '../../components/LanguageToggle';

type AppView = 'dashboard' | 'agenda' | 'settings' | 'admin';
type UserRole = 'owner' | 'staff' | 'admin';

type AppLayoutNavbarProps = {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  userRole: UserRole;
  language: Language;
  onLanguageChange: (language: Language) => void;
  t: TFunction;
};

const AppLayoutNavbar = ({
  activeView,
  onNavigate,
  onLogout,
  userRole,
  language,
  onLanguageChange,
  t,
}: AppLayoutNavbarProps) => {
  const nextLanguage = language === 'es' ? 'en' : 'es';
  const showAdmin = userRole === 'admin';
  const showOwnerViews = userRole !== 'admin';
  const layoutTitle = showAdmin ? t('layout.titleAdmin') : t('layout.title');

  return (
    <>
      <header className={styles.topBar}>
        <div className={styles.brand}>
          <strong>Eventflow</strong>
          <span>{layoutTitle}</span>
        </div>
        <nav className={styles.links}>
          {showOwnerViews ? (
            <>
              <button
                type="button"
                className={activeView === 'dashboard' ? styles.activeLink : styles.link}
                onClick={() => onNavigate('dashboard')}
              >
                {t('nav.dashboard')}
              </button>
              <button
                type="button"
                className={activeView === 'agenda' ? styles.activeLink : styles.link}
                onClick={() => onNavigate('agenda')}
              >
                {t('nav.agenda')}
              </button>
              <button
                type="button"
                className={activeView === 'settings' ? styles.activeLink : styles.link}
                onClick={() => onNavigate('settings')}
              >
                {t('nav.settings')}
              </button>
            </>
          ) : null}
          {showAdmin ? (
            <button
              type="button"
              className={activeView === 'admin' ? styles.activeLink : styles.link}
              onClick={() => onNavigate('admin')}
            >
              {t('nav.admin')}
            </button>
          ) : null}
        </nav>
        <div className={styles.actions}>
          <LanguageToggle
            language={language}
            onLanguageChange={onLanguageChange}
            labels={{ es: t('nav.language.es'), en: t('nav.language.en') }}
          />
          <button type="button" onClick={onLogout} className={styles.logout}>
            {t('layout.logout')}
          </button>
        </div>
      </header>

      <nav className={showAdmin ? styles.bottomBarAdmin : styles.bottomBar} aria-label="Mobile navigation">
        {showOwnerViews ? (
          <>
            <button
              type="button"
              className={activeView === 'dashboard' ? styles.bottomActive : styles.bottomItem}
              onClick={() => onNavigate('dashboard')}
            >
              <i className="bi bi-grid" aria-hidden="true" />
              <span>{t('nav.dashboard')}</span>
            </button>
            <button
              type="button"
              className={activeView === 'agenda' ? styles.bottomActive : styles.bottomItem}
              onClick={() => onNavigate('agenda')}
            >
              <i className="bi bi-calendar3" aria-hidden="true" />
              <span>{t('nav.agenda')}</span>
            </button>
            <button
              type="button"
              className={activeView === 'settings' ? styles.bottomActive : styles.bottomItem}
              onClick={() => onNavigate('settings')}
            >
              <i className="bi bi-sliders" aria-hidden="true" />
              <span>{t('nav.settings')}</span>
            </button>
          </>
        ) : null}
        {showAdmin ? (
          <button
            type="button"
            className={activeView === 'admin' ? styles.bottomActive : styles.bottomItem}
            onClick={() => onNavigate('admin')}
          >
            <i className="bi bi-people" aria-hidden="true" />
            <span>{t('nav.admin')}</span>
          </button>
        ) : null}
        <button className={styles.bottomItem} type="button" onClick={() => onLanguageChange(nextLanguage)}>
          <i className="bi bi-translate" aria-hidden="true" />
          <span>{nextLanguage.toUpperCase()}</span>
        </button>
        <button className={styles.bottomItem} type="button" onClick={onLogout}>
          <i className="bi bi-box-arrow-right" aria-hidden="true" />
          <span>{t('layout.logout')}</span>
        </button>
      </nav>
    </>
  );
};

export default AppLayoutNavbar;
