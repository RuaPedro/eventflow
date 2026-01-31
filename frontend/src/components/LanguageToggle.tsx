import { useEffect, useRef, useState } from 'react';
import type { Language } from '../i18n/translations';
import styles from './LanguageToggle.module.css';

type LanguageToggleProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  labels: {
    es: string;
    en: string;
  };
  className?: string;
};

const LanguageToggle = ({ language, onLanguageChange, labels, className }: LanguageToggleProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (nextLanguage: Language) => {
    onLanguageChange(nextLanguage);
    setIsOpen(false);
  };

  return (
    <div className={`${styles.wrapper}${className ? ` ${className}` : ''}`} ref={wrapperRef}>
      <button
        className={styles.toggleButton}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Switch language"
      >
        <i className={`bi bi-translate ${styles.icon}`} aria-hidden="true" />
      </button>
      {isOpen ? (
        <div className={styles.menu} role="menu">
          <button
            className={language === 'es' ? styles.optionActive : styles.option}
            type="button"
            role="menuitem"
            onClick={() => handleSelect('es')}
          >
            {labels.es}
          </button>
          <button
            className={language === 'en' ? styles.optionActive : styles.option}
            type="button"
            role="menuitem"
            onClick={() => handleSelect('en')}
          >
            {labels.en}
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default LanguageToggle;
