import type { TFunction } from '../../i18n/translations';

type SalonOwner = {
  id: number;
  is_active: boolean;
  business_name?: string;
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

type AdminDashboardProps = {
  t: TFunction;
  owners: SalonOwner[];
  subscriptions: Subscription[];
  loading: boolean;
  onActivateOwner: (ownerId: number) => void;
  onOpenOwnerForm: () => void;
  onOpenSubscriptionForm: () => void;
  onOpenPlanManager: () => void;
};

const parseAmount = (value?: number | string) => {
  if (value === undefined || value === null) {
    return 0;
  }
  const numeric = typeof value === 'number' ? value : Number.parseFloat(String(value));
  return Number.isFinite(numeric) ? numeric : 0;
};

const getMonthlyRevenue = (subscription: Subscription) => {
  const amount = parseAmount(subscription.amount);
  if (!amount) {
    return 0;
  }
  if (subscription.billing_cycle === 'yearly') {
    return amount / 12;
  }
  return amount;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);

const isExpiringSoon = (endDate?: string | null) => {
  if (!endDate) {
    return false;
  }
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) {
    return false;
  }
  const now = new Date();
  const diffDays = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 30;
};

const AdminDashboard = ({
  t,
  owners,
  subscriptions,
  loading,
  onActivateOwner,
  onOpenOwnerForm,
  onOpenSubscriptionForm,
  onOpenPlanManager,
}: AdminDashboardProps) => {
  const totalOwners = owners.length;
  const activeOwners = owners.filter((owner) => owner.is_active).length;
  const pendingOwners = owners.filter((owner) => !owner.is_active);
  const activeSubscriptions = subscriptions.filter((subscription) => subscription.is_active);
  const activeSubscriptionCount = activeSubscriptions.length;
  const expiringSoonCount = activeSubscriptions.filter((subscription) => isExpiringSoon(subscription.end_date)).length;

  const mrr = activeSubscriptions.reduce((total, subscription) => total + getMonthlyRevenue(subscription), 0);
  const arr = mrr * 12;

  const planCounts = activeSubscriptions.reduce<Record<string, number>>((counts, subscription) => {
    const label = subscription.plan?.name || t('admin.plan.unknown');
    counts[label] = (counts[label] ?? 0) + 1;
    return counts;
  }, {});

  const popularPlan = Object.entries(planCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? t('admin.plan.unknown');

  const formatOwnerName = (owner: SalonOwner) => {
    const user = owner.user ?? {};
    const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ');
    return fullName || user.username || user.email || owner.business_name || `#${owner.id}`;
  };

  return (
    <section className="admin-dashboard">
      <div className="admin-section-header">
        <h2>{t('admin.dashboard.title')}</h2>
        <p>{t('admin.dashboard.subtitle')}</p>
      </div>
      <div className="admin-actions-bar">
        <button type="button" className="admin-primary" onClick={onOpenOwnerForm}>
          {t('admin.actions.createOwner')}
        </button>
        <button type="button" className="admin-secondary" onClick={onOpenSubscriptionForm}>
          {t('admin.actions.assignSubscription')}
        </button>
        <button type="button" className="admin-secondary" onClick={onOpenPlanManager}>
          {t('admin.actions.managePlans')}
        </button>
      </div>
      {loading ? (
        <div className="admin-loading">{t('admin.loading')}</div>
      ) : (
        <div className="admin-dashboard-grid">
          <div className="admin-metric">
            <span>{t('admin.metrics.totalOwners')}</span>
            <strong>{totalOwners}</strong>
            <p>
              {t('admin.metrics.activeOwners')} {activeOwners}
            </p>
          </div>
          <div className="admin-metric">
            <span>{t('admin.metrics.activeSubscriptions')}</span>
            <strong>{activeSubscriptionCount}</strong>
            <p>
              {t('admin.metrics.expiring')} {expiringSoonCount}
            </p>
          </div>
          <div className="admin-metric">
            <span>{t('admin.metrics.mrr')}</span>
            <strong>{formatCurrency(mrr)}</strong>
            <p>
              {t('admin.metrics.arr')} {formatCurrency(arr)}
            </p>
          </div>
          <div className="admin-metric">
            <span>{t('admin.metrics.popularPlan')}</span>
            <strong>{popularPlan}</strong>
            <p>{t('admin.metrics.planBreakdown')}</p>
          </div>
          <div className="admin-metric admin-metric-wide">
            <span>{t('admin.metrics.planBreakdown')}</span>
            <div className="admin-plan-list">
              {Object.entries(planCounts).map(([plan, count]) => (
                <div key={plan} className="admin-plan-row">
                  <span>{plan}</span>
                  <strong>{count}</strong>
                </div>
              ))}
              {Object.keys(planCounts).length === 0 ? (
                <div className="admin-empty">{t('admin.noPlans')}</div>
              ) : null}
            </div>
          </div>
        </div>
      )}
      <div className="admin-card">
        <h3>{t('admin.approvals.title')}</h3>
        <p>{t('admin.approvals.subtitle')}</p>
        {pendingOwners.length === 0 ? (
          <div className="admin-empty">{t('admin.approvals.empty')}</div>
        ) : (
          <div className="admin-plan-list">
            {pendingOwners.map((owner) => (
              <div key={owner.id} className="admin-list-item">
                <div>
                  <strong>{formatOwnerName(owner)}</strong>
                  <span>{owner.business_name ?? t('admin.approvals.unknownBusiness')}</span>
                </div>
                <button
                  className="admin-secondary"
                  type="button"
                  disabled={loading}
                  onClick={() => onActivateOwner(owner.id)}
                >
                  {t('admin.approvals.activate')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminDashboard;
