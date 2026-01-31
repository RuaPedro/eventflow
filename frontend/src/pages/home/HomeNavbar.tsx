import styles from './HomeNavbar.module.css';
import type { Language, TFunction } from '../../i18n/translations';
import LanguageToggle from '../../components/LanguageToggle';

type HomeNavbarProps = {
  onLogin: () => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  t: TFunction;
};

const HomeNavbar = ({ onLogin, language, onLanguageChange, t }: HomeNavbarProps) => {
  const nextLanguage = language === 'es' ? 'en' : 'es';

  return (
    <>
      <header className={styles.topBar}>
        <div className={styles.brand}>Eventflow</div>
        <nav className={styles.links}>
          <a href="#features">{t('nav.features')}</a>
          <a href="#process">{t('nav.process')}</a>
          <a href="#pricing">{t('nav.pricing')}</a>
        </nav>
        <div className={styles.actions}>
          <LanguageToggle
            language={language}
            onLanguageChange={onLanguageChange}
            labels={{ es: t('nav.language.es'), en: t('nav.language.en') }}
          />
          <button className={styles.loginButton} onClick={onLogin} type="button">
            {t('nav.login')}
          </button>
        </div>
      </header>

      <nav className={styles.bottomBar} aria-label="Mobile navigation">
        <a className={styles.bottomItem} href="#features">
          <i className="bi bi-stars" aria-hidden="true" />
          <span>{t('nav.features')}</span>
        </a>
        <a className={styles.bottomItem} href="#process">
          <i className="bi bi-diagram-3" aria-hidden="true" />
          <span>{t('nav.process')}</span>
        </a>
        <a className={styles.bottomItem} href="#pricing">
          <i className="bi bi-tag" aria-hidden="true" />
          <span>{t('nav.pricing')}</span>
        </a>
        <button className={styles.bottomItem} type="button" onClick={onLogin}>
          <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
          <span>{t('nav.login')}</span>
        </button>
        <button className={styles.bottomItem} type="button" onClick={() => onLanguageChange(nextLanguage)}>
          <i className="bi bi-translate" aria-hidden="true" />
          <span>{nextLanguage.toUpperCase()}</span>
        </button>
      </nav>
    </>
  );
};

export default HomeNavbar;
