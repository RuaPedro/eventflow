import { useMemo, useState, type FormEvent } from 'react';
import type { TFunction } from '../../i18n/translations';

type OwnerOption = {
  id: number;
  business_name: string;
};

type SubscriptionPlan = {
  id: number;
  name: string;
  monthly_price: number | string;
  yearly_price: number | string;
  max_salons: number;
};

type OwnerSubscriptionFormProps = {
  t: TFunction;
  owners: OwnerOption[];
  plans: SubscriptionPlan[];
  loading: boolean;
  onCreate: (payload: {
    ownerId: number;
    planId: number;
    billingCycle: 'monthly' | 'yearly';
  }) => Promise<void>;
};

const OwnerSubscriptionForm = ({ t, owners, plans, onCreate, loading }: OwnerSubscriptionFormProps) => {
  const [ownerId, setOwnerId] = useState('');
  const [planId, setPlanId] = useState('');
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [error, setError] = useState('');

  const selectedPlan = useMemo(() => plans.find((plan) => String(plan.id) === planId), [planId, plans]);

  const amount = useMemo(() => {
    if (!selectedPlan) {
      return 0;
    }
    return billing === 'yearly' ? selectedPlan.yearly_price : selectedPlan.monthly_price;
  }, [billing, selectedPlan]);

  const maxSalons = selectedPlan?.max_salons ?? 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!ownerId) {
      setError(t('admin.subscription.ownerRequired'));
      return;
    }
    if (!planId) {
      setError(t('admin.subscription.planRequired'));
      return;
    }
    try {
      await onCreate({
        ownerId: Number(ownerId),
        planId: Number(planId),
        billingCycle: billing,
      });
      setOwnerId('');
      setPlanId('');
      setBilling('monthly');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    }
  };

  return (
    <form
      className="admin-card"
      onSubmit={handleSubmit}
      onReset={() => {
        setOwnerId('');
        setPlanId('');
        setBilling('monthly');
        setError('');
      }}
    >
      <div>
        <h3>{t('admin.subscription.title')}</h3>
        <p>{t('admin.subscription.subtitle')}</p>
      </div>
      <label>
        {t('admin.subscription.owner')}
        <select value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
          <option value="">{t('admin.subscription.ownerSelect')}</option>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.business_name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('admin.subscription.plan')}
        <select value={planId} onChange={(event) => setPlanId(event.target.value)}>
          <option value="">{t('admin.subscription.planSelect')}</option>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('admin.subscription.billing')}
        <select value={billing} onChange={(event) => setBilling(event.target.value as typeof billing)}>
          <option value="monthly">{t('admin.subscription.monthly')}</option>
          <option value="yearly">{t('admin.subscription.yearly')}</option>
        </select>
      </label>
      <div className="admin-grid">
        <label>
          {t('admin.subscription.maxSalons')}
          <input type="number" value={maxSalons} readOnly />
        </label>
        <label>
          {t('admin.subscription.amount')}
          <input type="text" value={`$${amount} MXN`} readOnly />
        </label>
      </div>
      {error ? <span className="admin-error">{error}</span> : null}
      <div className="admin-actions">
        <button type="reset" className="admin-secondary">
          {t('admin.subscription.reset')}
        </button>
        <button type="submit" className="admin-primary" disabled={loading}>
          {t('admin.subscription.submit')}
        </button>
      </div>
    </form>
  );
};

export default OwnerSubscriptionForm;
