import { useMemo, useState, type FormEvent } from 'react';
import type { TFunction } from '../../i18n/translations';

type SubscriptionPlan = {
  id: number;
  code: string;
  name: string;
  tagline?: string;
  description?: string;
  features?: string;
  monthly_price: number | string;
  yearly_price: number | string;
  max_salons: number;
  is_active: boolean;
  display_order: number;
};

type SubscriptionPlanManagerProps = {
  t: TFunction;
  plans: SubscriptionPlan[];
  loading: boolean;
  onCreate: (payload: Omit<SubscriptionPlan, 'id'>) => Promise<void>;
  onUpdate: (planId: number, payload: Partial<SubscriptionPlan>) => Promise<void>;
  onDelete: (planId: number) => Promise<void>;
};

const emptyPlan = {
  code: '',
  name: '',
  tagline: '',
  description: '',
  features: '',
  monthly_price: 0,
  yearly_price: 0,
  max_salons: 1,
  is_active: true,
  display_order: 0,
};

const SubscriptionPlanManager = ({ t, plans, loading, onCreate, onUpdate, onDelete }: SubscriptionPlanManagerProps) => {
  const [draft, setDraft] = useState(emptyPlan);
  const [editDraft, setEditDraft] = useState(emptyPlan);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const sortedPlans = useMemo(
    () => [...plans].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
    [plans]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    try {
      await onCreate(draft);
      setDraft(emptyPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    }
  };

  const handleEdit = (plan: SubscriptionPlan) => {
    setEditingId(plan.id);
    setEditDraft({
      code: plan.code,
      name: plan.name,
      tagline: plan.tagline ?? '',
      description: plan.description ?? '',
      features: plan.features ?? '',
      monthly_price: plan.monthly_price,
      yearly_price: plan.yearly_price,
      max_salons: plan.max_salons,
      is_active: plan.is_active,
      display_order: plan.display_order,
    });
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) {
      return;
    }
    setError('');
    try {
      await onUpdate(editingId, editDraft);
      setEditingId(null);
      setEditDraft(emptyPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    }
  };

  return (
    <section className="admin-card">
      <div>
        <h3>{t('admin.plans.title')}</h3>
        <p>{t('admin.plans.subtitle')}</p>
      </div>

      <form className="admin-plan-form" onSubmit={handleSubmit}>
        <div className="admin-grid">
          <label>
            {t('admin.plans.code')}
            <input
              value={draft.code}
              onChange={(event) => setDraft((prev) => ({ ...prev, code: event.target.value }))}
              required
            />
          </label>
          <label>
            {t('admin.plans.name')}
            <input
              value={draft.name}
              onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
          </label>
        </div>
        <div className="admin-grid">
          <label>
            {t('admin.plans.tagline')}
            <input
              value={draft.tagline}
              onChange={(event) => setDraft((prev) => ({ ...prev, tagline: event.target.value }))}
            />
          </label>
          <label>
            {t('admin.plans.displayOrder')}
            <input
              type="number"
              value={draft.display_order}
              onChange={(event) => setDraft((prev) => ({ ...prev, display_order: Number(event.target.value) }))}
            />
          </label>
        </div>
        <label>
          {t('admin.plans.description')}
          <textarea
            value={draft.description}
            onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
          />
        </label>
        <label>
          {t('admin.plans.features')}
          <textarea
            value={draft.features}
            onChange={(event) => setDraft((prev) => ({ ...prev, features: event.target.value }))}
            placeholder={t('admin.plans.featuresHelp')}
          />
        </label>
        <div className="admin-grid">
          <label>
            {t('admin.plans.monthly')}
            <input
              type="number"
              value={draft.monthly_price}
              onChange={(event) => setDraft((prev) => ({ ...prev, monthly_price: Number(event.target.value) }))}
            />
          </label>
          <label>
            {t('admin.plans.yearly')}
            <input
              type="number"
              value={draft.yearly_price}
              onChange={(event) => setDraft((prev) => ({ ...prev, yearly_price: Number(event.target.value) }))}
            />
          </label>
        </div>
        <div className="admin-grid">
          <label>
            {t('admin.plans.maxSalons')}
            <input
              type="number"
              value={draft.max_salons}
              onChange={(event) => setDraft((prev) => ({ ...prev, max_salons: Number(event.target.value) }))}
            />
          </label>
          <label>
            {t('admin.plans.active')}
            <select
              value={draft.is_active ? 'yes' : 'no'}
              onChange={(event) => setDraft((prev) => ({ ...prev, is_active: event.target.value === 'yes' }))}
            >
              <option value="yes">{t('admin.plans.activeYes')}</option>
              <option value="no">{t('admin.plans.activeNo')}</option>
            </select>
          </label>
        </div>
        {error ? <span className="admin-error">{error}</span> : null}
        <div className="admin-actions">
          <button type="submit" className="admin-primary" disabled={loading}>
            {t('admin.plans.create')}
          </button>
        </div>
      </form>

      <div className="admin-plan-list">
        {sortedPlans.map((plan) => (
          <div key={plan.id} className="admin-list-item">
            <div>
              <strong>{plan.name}</strong>
              <span>{plan.code}</span>
            </div>
            <div className="admin-actions">
              <button type="button" className="admin-secondary" onClick={() => handleEdit(plan)}>
                {t('admin.plans.edit')}
              </button>
              <button type="button" className="admin-primary" onClick={() => onDelete(plan.id)}>
                {t('admin.plans.delete')}
              </button>
            </div>
          </div>
        ))}
        {sortedPlans.length === 0 ? <div className="admin-empty">{t('admin.plans.empty')}</div> : null}
      </div>

      {editingId ? (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h4>{t('admin.plans.edit')}</h4>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => {
                  setEditingId(null);
                  setEditDraft(emptyPlan);
                }}
                aria-label={t('admin.plans.cancel')}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <form className="admin-plan-form" onSubmit={handleUpdate}>
              <div className="admin-grid">
                <label>
                  {t('admin.plans.code')}
                  <input
                    value={editDraft.code}
                    onChange={(event) => setEditDraft((prev) => ({ ...prev, code: event.target.value }))}
                    required
                  />
                </label>
                <label>
                  {t('admin.plans.name')}
                  <input
                    value={editDraft.name}
                    onChange={(event) => setEditDraft((prev) => ({ ...prev, name: event.target.value }))}
                    required
                  />
                </label>
              </div>
              <div className="admin-grid">
                <label>
                  {t('admin.plans.tagline')}
                  <input
                    value={editDraft.tagline}
                    onChange={(event) => setEditDraft((prev) => ({ ...prev, tagline: event.target.value }))}
                  />
                </label>
                <label>
                  {t('admin.plans.displayOrder')}
                  <input
                    type="number"
                    value={editDraft.display_order}
                    onChange={(event) =>
                      setEditDraft((prev) => ({ ...prev, display_order: Number(event.target.value) }))
                    }
                  />
                </label>
              </div>
              <label>
                {t('admin.plans.description')}
                <textarea
                  value={editDraft.description}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, description: event.target.value }))}
                />
              </label>
              <label>
                {t('admin.plans.features')}
                <textarea
                  value={editDraft.features}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, features: event.target.value }))}
                  placeholder={t('admin.plans.featuresHelp')}
                />
              </label>
              <div className="admin-grid">
                <label>
                  {t('admin.plans.monthly')}
                  <input
                    type="number"
                    value={editDraft.monthly_price}
                    onChange={(event) =>
                      setEditDraft((prev) => ({ ...prev, monthly_price: Number(event.target.value) }))
                    }
                  />
                </label>
                <label>
                  {t('admin.plans.yearly')}
                  <input
                    type="number"
                    value={editDraft.yearly_price}
                    onChange={(event) =>
                      setEditDraft((prev) => ({ ...prev, yearly_price: Number(event.target.value) }))
                    }
                  />
                </label>
              </div>
              <div className="admin-grid">
                <label>
                  {t('admin.plans.maxSalons')}
                  <input
                    type="number"
                    value={editDraft.max_salons}
                    onChange={(event) =>
                      setEditDraft((prev) => ({ ...prev, max_salons: Number(event.target.value) }))
                    }
                  />
                </label>
                <label>
                  {t('admin.plans.active')}
                  <select
                    value={editDraft.is_active ? 'yes' : 'no'}
                    onChange={(event) =>
                      setEditDraft((prev) => ({ ...prev, is_active: event.target.value === 'yes' }))
                    }
                  >
                    <option value="yes">{t('admin.plans.activeYes')}</option>
                    <option value="no">{t('admin.plans.activeNo')}</option>
                  </select>
                </label>
              </div>
              <div className="admin-actions">
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setEditDraft(emptyPlan);
                  }}
                >
                  {t('admin.plans.cancel')}
                </button>
                <button type="submit" className="admin-primary" disabled={loading}>
                  {t('admin.plans.update')}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default SubscriptionPlanManager;
