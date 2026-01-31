import styles from './index.module.css';
import type { TFunction } from '../../i18n/translations';
import AppointmentForm from './AppointmentForm';
import Calendar from './Calendar';

type AgendaProps = {
  t: TFunction;
};

const Agenda = ({ t }: AgendaProps) => {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>{t('agenda.title')}</h1>
          <p>{t('agenda.subtitle')}</p>
        </div>
        <div className={styles.quickActions}>
          <button type="button" className={styles.primaryButton}>
            <i className="bi bi-plus-circle" aria-hidden="true" />
            {t('agenda.new')}
          </button>
          <button type="button" className={styles.secondaryButton}>
            <i className="bi bi-filter" aria-hidden="true" />
            {t('agenda.filter')}
          </button>
        </div>
      </header>
      <div className={styles.grid}>
        <Calendar t={t} />
        <AppointmentForm t={t} />
      </div>
    </div>
  );
};

export default Agenda;
