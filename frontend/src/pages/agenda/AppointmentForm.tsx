import styles from './AppointmentForm.module.css';
import type { TFunction } from '../../i18n/translations';

type AppointmentFormProps = {
  t: TFunction;
};

const AppointmentForm = ({ t }: AppointmentFormProps) => {
  return (
    <form className={styles.card}>
      <div className={styles.header}>
        <h2>{t('agenda.form.title')}</h2>
        <p>{t('agenda.form.subtitle')}</p>
      </div>
      <label>
        {t('agenda.form.name')}
        <input type="text" placeholder="Maria Lopez" />
      </label>
      <label>
        {t('agenda.form.phone')}
        <input type="tel" placeholder="55 1234 5678" />
      </label>
      <label>
        {t('agenda.form.date')}
        <input type="date" />
      </label>
      <label>
        {t('agenda.form.time')}
        <input type="time" />
      </label>
      <label>
        {t('agenda.form.salon')}
        <select defaultValue="">
          <option value="" disabled>
            {t('agenda.form.select')}
          </option>
          <option value="aurora">Aurora Hall</option>
          <option value="luna">Luna Garden</option>
          <option value="sol">Sol Terrace</option>
        </select>
      </label>
      <label>
        {t('agenda.form.note')}
        <textarea rows={3} placeholder={t('agenda.form.notePlaceholder')} />
      </label>
      <div className={styles.actions}>
        <button type="reset" className={styles.secondaryButton}>
          {t('agenda.form.reset')}
        </button>
        <button type="submit" className={styles.primaryButton}>
          {t('agenda.form.submit')}
        </button>
      </div>
    </form>
  );
};

export default AppointmentForm;
