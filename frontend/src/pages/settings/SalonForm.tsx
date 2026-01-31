import styles from './SalonForm.module.css';
import type { TFunction } from '../../i18n/translations';

type SalonFormProps = {
  t: TFunction;
  canCreate: boolean;
  remainingSalons: number;
};

const SalonForm = ({ t, canCreate, remainingSalons }: SalonFormProps) => {
  return (
    <form className={styles.card}>
      <div className={styles.header}>
        <h3>{t('settings.salonForm.title')}</h3>
        <p>{t('settings.salonForm.subtitle')}</p>
      </div>
      <div className={styles.badgeRow}>
        <span className={canCreate ? styles.badgeActive : styles.badgeBlocked}>
          {canCreate ? t('settings.salonForm.available') : t('settings.salonForm.limitReached')}
        </span>
        <span className={styles.remaining}>
          {t('settings.salonForm.remaining')} {remainingSalons}
        </span>
      </div>
      <label>
        {t('settings.salonForm.name')}
        <input type="text" placeholder="Aurora Hall" disabled={!canCreate} />
      </label>
      <label>
        {t('settings.salonForm.address')}
        <input type="text" placeholder="Av. Central 123" disabled={!canCreate} />
      </label>
      <div className={styles.row}>
        <label>
          {t('settings.salonForm.city')}
          <input type="text" placeholder="Guadalajara" disabled={!canCreate} />
        </label>
        <label>
          {t('settings.salonForm.state')}
          <input type="text" placeholder="Jalisco" disabled={!canCreate} />
        </label>
      </div>
      <label>
        {t('settings.salonForm.capacity')}
        <input type="number" min={1} placeholder="100" disabled={!canCreate} />
      </label>
      <label>
        {t('settings.salonForm.description')}
        <textarea rows={3} placeholder={t('settings.salonForm.descriptionPlaceholder')} disabled={!canCreate} />
      </label>
      <button className={styles.primaryButton} type="submit" disabled={!canCreate}>
        {t('settings.salonForm.submit')}
      </button>
      {!canCreate ? <p className={styles.help}>{t('settings.salonForm.upgradeHint')}</p> : null}
    </form>
  );
};

export default SalonForm;
