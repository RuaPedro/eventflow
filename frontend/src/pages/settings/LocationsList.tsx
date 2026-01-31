import styles from './LocationsList.module.css';
import type { TFunction } from '../../i18n/translations';

type Salon = {
  id: string;
  name: string;
  city: string;
  status: string;
};

type LocationsListProps = {
  t: TFunction;
  salons: Salon[];
};

const LocationsList = ({ t, salons }: LocationsListProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3>{t('settings.locations.title')}</h3>
        <button className={styles.ghostButton} type="button">
          {t('settings.locations.manage')}
        </button>
      </div>
      <div className={styles.list}>
        {salons.map((salon) => (
          <article key={salon.id} className={styles.item}>
            <div>
              <strong>{salon.name}</strong>
              <span>{salon.city}</span>
            </div>
            <span className={styles.status}>{salon.status}</span>
          </article>
        ))}
      </div>
    </div>
  );
};

export default LocationsList;
