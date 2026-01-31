import styles from './SaffMembersList.module.css';
import type { TFunction } from '../../i18n/translations';

type StaffMember = {
  id: string;
  name: string;
  role: string;
  salon: string;
};

type SaffMembersListProps = {
  t: TFunction;
  staff: StaffMember[];
};

const SaffMembersList = ({ t, staff }: SaffMembersListProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3>{t('settings.staff.listTitle')}</h3>
        <button className={styles.ghostButton} type="button">
          {t('settings.staff.manage')}
        </button>
      </div>
      <div className={styles.list}>
        {staff.map((member) => (
          <article key={member.id} className={styles.item}>
            <div>
              <strong>{member.name}</strong>
              <span>{member.role}</span>
            </div>
            <span className={styles.salon}>{member.salon}</span>
          </article>
        ))}
      </div>
    </div>
  );
};

export default SaffMembersList;
