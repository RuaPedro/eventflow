import { defaultHeaders, getApiUrl, getAuthHeaders } from './apiConfig';

type QueryParams = Record<string, string | number | boolean | null | undefined>;

type ApiResponse<T> = Promise<T>;

const buildQuery = (params?: QueryParams) => {
  const entries = Object.entries(params ?? {}).filter(([, value]) => value !== undefined && value !== null);
  if (entries.length === 0) {
    return '';
  }

  const query = entries
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');

  return `?${query}`;
};

const buildHeaders = (headers?: HeadersInit) => {
  const merged = new Headers();

  Object.entries(defaultHeaders).forEach(([key, value]) => {
    merged.set(key, value);
  });

  const authHeaders = getAuthHeaders();
  Object.entries(authHeaders).forEach(([key, value]) => {
    if (value !== undefined) {
      merged.set(key, value);
    }
  });

  if (headers) {
    new Headers(headers).forEach((value, key) => {
      merged.set(key, value);
    });
  }

  return merged;
};

const request = async <T>(path: string, options: RequestInit = {}): ApiResponse<T> => {
  const response = await fetch(getApiUrl(path), {
    ...options,
    headers: buildHeaders(options.headers),
  });

  if (!response.ok) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      const detail = typeof data === 'object' && data !== null ? (data as { detail?: string }).detail : undefined;
      throw new Error(detail ?? JSON.stringify(data));
    }

    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }

  if (response.status === 204) {
    return null as T;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
};

const USERS_ROOT = 'api-users/users';
const PROFILES_ROOT = 'api-users/profiles';
const SALON_OWNERS_ROOT = 'api-users/salon-owners';
const SALONS_ROOT = 'api-users/salons';
const STAFF_MEMBERS_ROOT = 'api-users/staff-members';
const SUBSCRIPTION_PLANS_ROOT = 'api-users/subscription-plans';
const SUBSCRIPTIONS_ROOT = 'api-users/subscriptions';
const PAYMENTS_ROOT = 'api-users/payments';

const withQuery = (path: string, params?: QueryParams) => `${path}/${buildQuery(params)}`;

export const listUsers = (params?: QueryParams) => request(withQuery(USERS_ROOT, params));
export const getUser = (id: number | string) => request(`${USERS_ROOT}/${id}/`);
export const createUser = (payload: Record<string, unknown>) =>
  request(`${USERS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateUser = (id: number | string, payload: Record<string, unknown>) =>
  request(`${USERS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchUser = (id: number | string, payload: Record<string, unknown>) =>
  request(`${USERS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteUser = (id: number | string) => request(`${USERS_ROOT}/${id}/`, { method: 'DELETE' });
export const getCurrentUser = () => request(`${USERS_ROOT}/me/`);
export const checkUsernameAvailable = (username: string) =>
  request<{ available: boolean }>(`${USERS_ROOT}/username_available/${buildQuery({ username })}`);

export const listProfiles = (params?: QueryParams) => request(withQuery(PROFILES_ROOT, params));
export const getProfile = (id: number | string) => request(`${PROFILES_ROOT}/${id}/`);
export const createProfile = (payload: Record<string, unknown>) =>
  request(`${PROFILES_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateProfile = (id: number | string, payload: Record<string, unknown>) =>
  request(`${PROFILES_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchProfile = (id: number | string, payload: Record<string, unknown>) =>
  request(`${PROFILES_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteProfile = (id: number | string) => request(`${PROFILES_ROOT}/${id}/`, { method: 'DELETE' });
export const getMyProfile = () => request(`${PROFILES_ROOT}/me/`);

export const listSalonOwners = (params?: QueryParams) => request(withQuery(SALON_OWNERS_ROOT, params));
export const getSalonOwner = (id: number | string) => request(`${SALON_OWNERS_ROOT}/${id}/`);
export const createSalonOwner = (payload: Record<string, unknown>) =>
  request(`${SALON_OWNERS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateSalonOwner = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SALON_OWNERS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchSalonOwner = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SALON_OWNERS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteSalonOwner = (id: number | string) => request(`${SALON_OWNERS_ROOT}/${id}/`, { method: 'DELETE' });
export const getMySalonOwner = () => request(`${SALON_OWNERS_ROOT}/me/`);
export const canCreateSalon = (id: number | string) => request(`${SALON_OWNERS_ROOT}/${id}/can_create_salon/`);

export const listSalons = (params?: QueryParams) => request(withQuery(SALONS_ROOT, params));
export const getSalon = (id: number | string) => request(`${SALONS_ROOT}/${id}/`);
export const createSalon = (payload: Record<string, unknown>) =>
  request(`${SALONS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateSalon = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SALONS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchSalon = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SALONS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteSalon = (id: number | string) => request(`${SALONS_ROOT}/${id}/`, { method: 'DELETE' });

export const listStaffMembers = (params?: QueryParams) => request(withQuery(STAFF_MEMBERS_ROOT, params));
export const getStaffMember = (id: number | string) => request(`${STAFF_MEMBERS_ROOT}/${id}/`);
export const createStaffMember = (payload: Record<string, unknown>) =>
  request(`${STAFF_MEMBERS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateStaffMember = (id: number | string, payload: Record<string, unknown>) =>
  request(`${STAFF_MEMBERS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchStaffMember = (id: number | string, payload: Record<string, unknown>) =>
  request(`${STAFF_MEMBERS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteStaffMember = (id: number | string) => request(`${STAFF_MEMBERS_ROOT}/${id}/`, { method: 'DELETE' });

export const listSubscriptionPlans = (params?: QueryParams) => request(withQuery(SUBSCRIPTION_PLANS_ROOT, params));
export const getSubscriptionPlan = (id: number | string) => request(`${SUBSCRIPTION_PLANS_ROOT}/${id}/`);
export const createSubscriptionPlan = (payload: Record<string, unknown>) =>
  request(`${SUBSCRIPTION_PLANS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateSubscriptionPlan = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SUBSCRIPTION_PLANS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchSubscriptionPlan = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SUBSCRIPTION_PLANS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteSubscriptionPlan = (id: number | string) =>
  request(`${SUBSCRIPTION_PLANS_ROOT}/${id}/`, { method: 'DELETE' });

export const listSubscriptions = (params?: QueryParams) => request(withQuery(SUBSCRIPTIONS_ROOT, params));
export const getSubscription = (id: number | string) => request(`${SUBSCRIPTIONS_ROOT}/${id}/`);
export const createSubscription = (payload: Record<string, unknown>) =>
  request(`${SUBSCRIPTIONS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateSubscription = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SUBSCRIPTIONS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchSubscription = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SUBSCRIPTIONS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteSubscription = (id: number | string) => request(`${SUBSCRIPTIONS_ROOT}/${id}/`, { method: 'DELETE' });
export const upgradeSubscriptionPlan = (
  id: number | string,
  payload: { plan_id: number; billing_cycle: string },
) => request(`${SUBSCRIPTIONS_ROOT}/${id}/upgrade_plan/`, { method: 'POST', body: JSON.stringify(payload) });

export const listPayments = (params?: QueryParams) => request(withQuery(PAYMENTS_ROOT, params));
export const getPayment = (id: number | string) => request(`${PAYMENTS_ROOT}/${id}/`);
export const createPayment = (payload: Record<string, unknown>) =>
  request(`${PAYMENTS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updatePayment = (id: number | string, payload: Record<string, unknown>) =>
  request(`${PAYMENTS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchPayment = (id: number | string, payload: Record<string, unknown>) =>
  request(`${PAYMENTS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deletePayment = (id: number | string) => request(`${PAYMENTS_ROOT}/${id}/`, { method: 'DELETE' });
export const approvePayment = (id: number | string) =>
  request(`${PAYMENTS_ROOT}/${id}/approve/`, { method: 'POST' });

export type SalonOwnerRegistrationPayload = {
  username: string;
  password: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  timezone?: string;
  business_name: string;
  business_description?: string;
  website?: string;
  plan_id: number;
  billing_cycle?: 'monthly' | 'yearly';
  payment_method: 'card' | 'cash' | 'transfer' | 'check' | 'other';
};

export type SalonOwnerRegistrationResponse = {
  user_id: number;
  owner_id: number;
  subscription_id: number;
  payment_id: number;
};

export const registerSalonOwner = (payload: SalonOwnerRegistrationPayload) =>
  request<SalonOwnerRegistrationResponse>('api-users/register/owner/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export type TokenPair = { access: string; refresh: string };

export const obtainToken = (payload: { username: string; password: string }) =>
  request<TokenPair>('api/token/', { method: 'POST', body: JSON.stringify(payload) });

export const refreshToken = (refresh: string) =>
  request<{ access: string }>('api/token/refresh/', { method: 'POST', body: JSON.stringify({ refresh }) });

export type CurrentUser = {
  id: number;
  username: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
};

export type UserProfileSummary = {
  id: number;
  rank?: string;
};

export const resolveUserRole = async () => {
  const user = (await getCurrentUser()) as CurrentUser;
  if (user.is_staff || user.is_superuser) {
    return 'admin' as const;
  }

  if (!user.is_active) {
    return 'owner' as const;
  }

  try {
    const profile = (await getMyProfile()) as UserProfileSummary;
    if (profile.rank === 'salon_owner') {
      return 'owner' as const;
    }
  } catch {
    // Fall back to owner when profile is not available.
  }

  return 'owner' as const;
};
