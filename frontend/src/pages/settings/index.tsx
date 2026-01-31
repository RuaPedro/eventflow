import styles from './index.module.css';
import type { TFunction } from '../../i18n/translations';
import SalonForm from './SalonForm';
import LocationsList from './LocationsList';
import SaffMembersList from './SaffMembersList';
import StaffMembersForm from './StaffMembersForm';

type UserRole = 'owner' | 'staff' | 'admin';

type SettingsProps = {
  t: TFunction;
  role: UserRole;
};

const Settings = ({ t, role }: SettingsProps) => {
  const subscription = {
    plan: t('settings.plan.pro'),
    maxSalons: 3,
    usedSalons: 2,
    ends: '2025-12-01',
    active: true,
  };

  const remaining = Math.max(0, subscription.maxSalons - subscription.usedSalons);
  const canCreateSalon = subscription.active && remaining > 0;
  const showStaffManagement = role !== 'owner';

  const salons = [
    { id: 'aurora', name: 'Aurora Hall', city: 'Guadalajara', status: t('settings.status.active') },
    { id: 'luna', name: 'Luna Garden', city: 'Monterrey', status: t('settings.status.active') },
  ];

  const staffMembers = [
    { id: '1', name: 'Daniela Soto', role: t('settings.staff.role.manager'), salon: 'Aurora Hall' },
    { id: '2', name: 'Luis Andrade', role: t('settings.staff.role.reception'), salon: 'Luna Garden' },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>{t('settings.title')}</h1>
          <p>{t('settings.subtitle')}</p>
        </div>
        <div className={styles.planCard}>
          <span>{t('settings.plan.label')}</span>
          <strong>{subscription.plan}</strong>
          <p>
            {t('settings.plan.usage')} {subscription.usedSalons}/{subscription.maxSalons}
          </p>
          <p className={styles.planMeta}>
            {subscription.active ? t('settings.plan.active') : t('settings.plan.inactive')} · {t('settings.plan.ends')}{' '}
            {subscription.ends}
          </p>
        </div>
      </header>

      {!subscription.active ? (
        <div className={styles.alert}>{t('settings.plan.alert')}</div>
      ) : null}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>{t('settings.section.salons')}</h2>
          <p>{t('settings.section.salonsSubtitle')}</p>
        </div>
        <div className={styles.sectionGrid}>
          <SalonForm t={t} canCreate={canCreateSalon} remainingSalons={remaining} />
          <LocationsList t={t} salons={salons} />
        </div>
      </section>

      {showStaffManagement ? (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>{t('settings.section.staff')}</h2>
            <p>{t('settings.section.staffSubtitle')}</p>
          </div>
          <div className={styles.sectionGrid}>
            <StaffMembersForm t={t} />
            <SaffMembersList t={t} staff={staffMembers} />
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default Settings;
