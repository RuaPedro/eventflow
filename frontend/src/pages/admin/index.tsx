import { useEffect, useMemo, useState } from 'react';
import './index.css';
import type { TFunction } from '../../i18n/translations';
import AdminDashboard from './AdminDashboard';
import SalonOwnerList from './SalonOwnerList';
import SalonOwnerForm from './SalonOwnerForm';
import OwnerSubscriptionForm from './OwnerSubscriptionForm';
import SubscriptionPlanManager from './SubscriptionPlanManager';
import {
  createSalonOwner,
  createSubscription,
  createSubscriptionPlan,
  createUser,
  deleteSubscriptionPlan,
  deleteSalonOwner,
  listSalonOwners,
  listSubscriptionPlans,
  listSubscriptions,
  patchSalonOwner,
  updateSubscriptionPlan,
} from '../../api/apiUsers';

type UserRole = 'owner' | 'staff' | 'admin';

type AdminProps = {
  t: TFunction;
  role: UserRole;
};

type SalonOwner = {
  id: number;
  business_name: string;
  is_active: boolean;
  user?: {
    username?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
  };
};

type Subscription = {
  id: number;
  salon_owner: number;
  plan?: { id: number; name: string; code?: string };
  billing_cycle?: 'monthly' | 'yearly';
  amount?: number | string;
  is_active?: boolean;
  end_date?: string | null;
  created_at?: string;
};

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

const Admin = ({ t, role }: AdminProps) => {
  if (role !== 'admin') {
    return (
      <div className="admin-page">
        <header className="admin-header">
          <h1>{t('admin.restrictedTitle')}</h1>
          <p>{t('admin.restrictedSubtitle')}</p>
        </header>
      </div>
    );
  }

  const [owners, setOwners] = useState<SalonOwner[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOwnerForm, setShowOwnerForm] = useState(false);
  const [showSubscriptionForm, setShowSubscriptionForm] = useState(false);
  const [showPlanManager, setShowPlanManager] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ownersData, subscriptionsData, plansData] = await Promise.all([
        listSalonOwners(),
        listSubscriptions(),
        listSubscriptionPlans(),
      ]);
      setOwners(ownersData as SalonOwner[]);
      setSubscriptions(subscriptionsData as Subscription[]);
      setPlans(plansData as SubscriptionPlan[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const ownerSummaries = useMemo(() => {
    const subscriptionMap = new Map<number, Subscription[]>();
    subscriptions.forEach((subscription) => {
      const list = subscriptionMap.get(subscription.salon_owner) ?? [];
      list.push(subscription);
      subscriptionMap.set(subscription.salon_owner, list);
    });

    const getCurrentSubscription = (ownerId: number) => {
      const list = subscriptionMap.get(ownerId) ?? [];
      if (list.length === 0) {
        return null;
      }
      const active = list.find((item) => item.is_active);
      if (active) {
        return active;
      }
      return [...list].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))[0] ?? null;
    };

    return owners.map((owner) => {
      const user = owner.user ?? {};
      const name = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || user.email || '-';
      const subscription = getCurrentSubscription(owner.id);
      return {
        id: owner.id,
        name,
        business: owner.business_name,
        plan: subscription?.plan?.name || t('admin.plan.none'),
        username: user.username,
        email: user.email,
        status: owner.is_active ? t('admin.status.active') : t('admin.status.pending'),
      };
    });
  }, [owners, subscriptions, t]);

  const handleCreateOwner = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    businessName: string;
    isActive: boolean;
  }) => {
    const userPayload = {
      username: payload.username,
      email: payload.email,
      first_name: payload.firstName,
      last_name: payload.lastName,
      password: payload.password,
      is_active: true,
      is_staff: false,
      is_superuser: false,
    };
    const user = (await createUser(userPayload)) as { id: number };
    await createSalonOwner({
      user_id: user.id,
      business_name: payload.businessName,
      is_active: payload.isActive,
    });
    await loadData();
  };

  const handleCreateSubscription = async (payload: {
    ownerId: number;
    planId: number;
    billingCycle: 'monthly' | 'yearly';
  }) => {
    await createSubscription({
      salon_owner: payload.ownerId,
      plan_id: payload.planId,
      billing_cycle: payload.billingCycle,
    });
    await loadData();
  };

  const handleCreatePlan = async (payload: Omit<SubscriptionPlan, 'id'>) => {
    await createSubscriptionPlan(payload);
    await loadData();
  };

  const handleUpdatePlan = async (planId: number, payload: Partial<SubscriptionPlan>) => {
    await updateSubscriptionPlan(planId, payload);
    await loadData();
  };

  const handleDeletePlan = async (planId: number) => {
    await deleteSubscriptionPlan(planId);
    await loadData();
  };

  const handleActivateOwner = async (ownerId: number) => {
    setLoading(true);
    setError('');
    try {
      await patchSalonOwner(ownerId, { is_active: true });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOwner = async (ownerId: number) => {
    setLoading(true);
    setError('');
    try {
      await deleteSalonOwner(ownerId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <h1>{t('admin.title')}</h1>
          <p>{t('admin.subtitle')}</p>
        </div>
      </header>

      <AdminDashboard
        t={t}
        owners={owners}
        subscriptions={subscriptions}
        loading={loading}
        onActivateOwner={handleActivateOwner}
        onOpenOwnerForm={() => setShowOwnerForm(true)}
        onOpenSubscriptionForm={() => setShowSubscriptionForm(true)}
        onOpenPlanManager={() => setShowPlanManager(true)}
      />
      {error ? <div className="admin-error">{error}</div> : null}
      <SalonOwnerList
        t={t}
        owners={ownerSummaries}
        loading={loading}
        onDelete={handleDeleteOwner}
      />

      {showOwnerForm ? (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h4>{t('admin.ownerForm.title')}</h4>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowOwnerForm(false)}
                aria-label={t('admin.plans.cancel')}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <SalonOwnerForm t={t} onCreate={handleCreateOwner} loading={loading} />
          </div>
        </div>
      ) : null}

      {showSubscriptionForm ? (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h4>{t('admin.subscription.title')}</h4>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowSubscriptionForm(false)}
                aria-label={t('admin.plans.cancel')}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <OwnerSubscriptionForm
              t={t}
              owners={owners}
              plans={plans}
              onCreate={handleCreateSubscription}
              loading={loading}
            />
          </div>
        </div>
      ) : null}

      {showPlanManager ? (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h4>{t('admin.plans.title')}</h4>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowPlanManager(false)}
                aria-label={t('admin.plans.cancel')}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <SubscriptionPlanManager
              t={t}
              plans={plans}
              loading={loading}
              onCreate={handleCreatePlan}
              onUpdate={handleUpdatePlan}
              onDelete={handleDeletePlan}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Admin;
