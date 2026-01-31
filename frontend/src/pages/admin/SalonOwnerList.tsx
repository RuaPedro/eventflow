import { useEffect, useRef, useState } from 'react';
import type { TFunction } from '../../i18n/translations';

type Owner = {
  id: number;
  name: string;
  business: string;
  plan: string;
  username?: string;
  email?: string;
  status: string;
};

type SalonOwnerListProps = {
  t: TFunction;
  owners: Owner[];
  loading: boolean;
  onDelete: (ownerId: number) => void;
};

const SalonOwnerList = ({ t, owners, loading, onDelete }: SalonOwnerListProps) => {
  const [selectedOwner, setSelectedOwner] = useState<Owner | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenuId) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openMenuId]);

  return (
    <section className="admin-list">
      <div className="admin-header">
        <div>
          <h3>{t('admin.owners.title')}</h3>
          <p>{t('admin.owners.subtitle')}</p>
        </div>
      </div>
      <div>
        {loading ? <div className="admin-loading">{t('admin.loading')}</div> : null}
        {!loading && owners.length === 0 ? <div className="admin-empty">{t('admin.owners.empty')}</div> : null}
        {owners.map((owner) => (
          <div key={owner.id} className="admin-list-item">
            <div>
              <strong>{owner.business}</strong>
              <span>
                {owner.name} · {owner.plan}
              </span>
            </div>
            <div className="admin-actions">
              <span className={`admin-status ${owner.status === t('admin.status.pending') ? 'pending' : ''}`}>
                {owner.status}
              </span>
              <div className="admin-menu" ref={openMenuId === owner.id ? menuRef : null}>
                <button
                  type="button"
                  className="admin-menu-trigger"
                  onClick={() => setOpenMenuId((prev) => (prev === owner.id ? null : owner.id))}
                  aria-label={t('admin.owners.view')}
                >
                  <i className="bi bi-three-dots" aria-hidden="true" />
                </button>
                {openMenuId === owner.id ? (
                  <div className="admin-menu-list">
                    <button
                      type="button"
                      className="admin-menu-item"
                      onClick={() => {
                        setSelectedOwner(owner);
                        setOpenMenuId(null);
                      }}
                    >
                      {t('admin.owners.view')}
                    </button>
                    <button
                      type="button"
                      className="admin-menu-item admin-menu-danger"
                      onClick={() => {
                        onDelete(owner.id);
                        setOpenMenuId(null);
                      }}
                    >
                      {t('admin.owners.delete')}
                    </button>
                  </div>
                ) : null}
              </div>

            </div>
          </div>
        ))}
      </div>
      {selectedOwner ? (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h4>{t('admin.owners.detailsTitle')}</h4>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedOwner(null)}
                aria-label={t('admin.plans.cancel')}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <div className="admin-detail-grid">
              <div>
                <span>{t('admin.owners.detail.business')}</span>
                <strong>{selectedOwner.business}</strong>
              </div>
              <div>
                <span>{t('admin.owners.detail.name')}</span>
                <strong>{selectedOwner.name}</strong>
              </div>
              <div>
                <span>{t('admin.owners.detail.username')}</span>
                <strong>{selectedOwner.username || '-'}</strong>
              </div>
              <div>
                <span>{t('admin.owners.detail.email')}</span>
                <strong>{selectedOwner.email || '-'}</strong>
              </div>
              <div>
                <span>{t('admin.owners.detail.plan')}</span>
                <strong>{selectedOwner.plan}</strong>
              </div>
              <div>
                <span>{t('admin.owners.detail.status')}</span>
                <strong>{selectedOwner.status}</strong>
              </div>
            </div>
            <div className="admin-actions">
              <button type="button" className="admin-secondary" onClick={() => setSelectedOwner(null)}>
                {t('admin.plans.cancel')}
              </button>
              <button type="button" className="admin-danger" onClick={() => onDelete(selectedOwner.id)}>
                {t('admin.owners.delete')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default SalonOwnerList;
