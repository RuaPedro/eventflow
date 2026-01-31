import styles from './StaffMembersForm.module.css';
import type { TFunction } from '../../i18n/translations';

type StaffMembersFormProps = {
  t: TFunction;
};

const StaffMembersForm = ({ t }: StaffMembersFormProps) => {
  return (
    <form className={styles.card}>
      <div className={styles.header}>
        <h3>{t('settings.staff.formTitle')}</h3>
        <p>{t('settings.staff.formSubtitle')}</p>
      </div>
      <label>
        {t('settings.staff.name')}
        <input type="text" placeholder="Camila Reyes" />
      </label>
      <label>
        {t('settings.staff.email')}
        <input type="email" placeholder="camila@evento.mx" />
      </label>
      <label>
        {t('settings.staff.position')}
        <select defaultValue="">
          <option value="" disabled>
            {t('settings.staff.select')}
          </option>
          <option value="manager">{t('settings.staff.role.manager')}</option>
          <option value="stylist">{t('settings.staff.role.stylist')}</option>
          <option value="reception">{t('settings.staff.role.reception')}</option>
          <option value="assistant">{t('settings.staff.role.assistant')}</option>
        </select>
      </label>
      <label>
        {t('settings.staff.salon')}
        <select defaultValue="">
          <option value="" disabled>
            {t('settings.staff.selectSalon')}
          </option>
          <option value="aurora">Aurora Hall</option>
          <option value="luna">Luna Garden</option>
        </select>
      </label>
      <div className={styles.actions}>
        <button type="reset" className={styles.secondaryButton}>
          {t('settings.staff.reset')}
        </button>
        <button type="submit" className={styles.primaryButton}>
          {t('settings.staff.submit')}
        </button>
      </div>
    </form>
  );
};

export default StaffMembersForm;
