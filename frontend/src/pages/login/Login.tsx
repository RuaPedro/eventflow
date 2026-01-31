import { useState } from 'react';
import styles from './Login.module.css';
import { obtainToken, resolveUserRole } from '../../api/apiUsers';
import type { Language, TFunction } from '../../i18n/translations';
import LanguageToggle from '../../components/LanguageToggle';

type LoginProps = {
  onSuccess: () => void;
  onBack: () => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  t: TFunction;
};

const Login = ({ onSuccess, onBack, language, onLanguageChange, t }: LoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const tokens = await obtainToken({ username, password });
      localStorage.setItem('accessToken', tokens.access);
      localStorage.setItem('refreshToken', tokens.refresh);
      const role = await resolveUserRole();
      localStorage.setItem('userRole', role);
      onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : t('login.error');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.topRow}>
          <button className={styles.back} type="button" onClick={onBack}>
            {t('login.back')}
          </button>
          <LanguageToggle
            language={language}
            onLanguageChange={onLanguageChange}
            labels={{ es: t('nav.language.es'), en: t('nav.language.en') }}
          />
        </div>
        <h1>{t('login.title')}</h1>
        <p>{t('login.subtitle')}</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <label>
            {t('login.username')}
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </label>
          <label>
            {t('login.password')}
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error ? <span className={styles.error}>{error}</span> : null}
          <button className={styles.primaryButton} type="submit" disabled={loading}>
            {loading ? t('login.loading') : t('login.submit')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
