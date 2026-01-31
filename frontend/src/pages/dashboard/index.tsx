import styles from './index.module.css';
import type { TFunction } from '../../i18n/translations';

type DashboardProps = {
  t: TFunction;
  onOpenAgenda: () => void;
};

const Dashboard = ({ t, onOpenAgenda }: DashboardProps) => {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>{t('dashboard.title')}</h1>
          <p>{t('dashboard.subtitle')}</p>
        </div>
        <button className={styles.primaryButton} type="button" onClick={onOpenAgenda}>
          {t('dashboard.cta')}
        </button>
      </header>

      <section className={styles.kpiGrid}>
        <article>
          <span>{t('dashboard.kpi.bookings')}</span>
          <strong>24</strong>
          <p>{t('dashboard.kpi.bookingsNote')}</p>
        </article>
        <article>
          <span>{t('dashboard.kpi.revenue')}</span>
          <strong>$48,200</strong>
          <p>{t('dashboard.kpi.revenueNote')}</p>
        </article>
        <article>
          <span>{t('dashboard.kpi.staff')}</span>
          <strong>12</strong>
          <p>{t('dashboard.kpi.staffNote')}</p>
        </article>
      </section>

      <section className={styles.focus}>
        <div className={styles.focusHeader}>
          <h2>{t('layout.focus.title')}</h2>
          <span>{t('dashboard.focus.badge')}</span>
        </div>
        <p>{t('layout.focus.subtitle')}</p>
        <div className={styles.focusGrid}>
          <div>
            <span>{t('layout.focus.appointments')}</span>
            <strong>{t('layout.focus.appointmentsValue')}</strong>
          </div>
          <div>
            <span>{t('layout.focus.events')}</span>
            <strong>{t('layout.focus.eventsValue')}</strong>
          </div>
          <div>
            <span>{t('layout.focus.staff')}</span>
            <strong>{t('layout.focus.staffValue')}</strong>
          </div>
        </div>
      </section>

      <section className={styles.cardGrid}>
        <article>
          <h3>{t('layout.card.plan.title')}</h3>
          <p>{t('layout.card.plan.body')}</p>
          <button type="button">{t('layout.card.plan.cta')}</button>
        </article>
        <article>
          <h3>{t('layout.card.staff.title')}</h3>
          <p>{t('layout.card.staff.body')}</p>
          <button type="button">{t('layout.card.staff.cta')}</button>
        </article>
        <article>
          <h3>{t('layout.card.tours.title')}</h3>
          <p>{t('layout.card.tours.body')}</p>
          <button type="button">{t('layout.card.tours.cta')}</button>
        </article>
      </section>

      <section className={styles.timeline}>
        <h2>{t('dashboard.timeline.title')}</h2>
        <div className={styles.timelineList}>
          <div>
            <span>2:00 PM</span>
            <strong>{t('dashboard.timeline.item1')}</strong>
          </div>
          <div>
            <span>4:30 PM</span>
            <strong>{t('dashboard.timeline.item2')}</strong>
          </div>
          <div>
            <span>7:00 PM</span>
            <strong>{t('dashboard.timeline.item3')}</strong>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
