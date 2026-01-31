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

const APPOINTMENTS_ROOT = 'api-events/appointments';
const SALON_PLANS_ROOT = 'api-events/salon-plans';
const EVENT_TYPES_ROOT = 'api-events/event-types';
const EVENTS_ROOT = 'api-events/events';
const EVENT_HOSTS_ROOT = 'api-events/event-hosts';
const INVITATIONS_ROOT = 'api-events/invitations';

const withQuery = (path: string, params?: QueryParams) => `${path}/${buildQuery(params)}`;

export const listAppointments = (params?: QueryParams) => request(withQuery(APPOINTMENTS_ROOT, params));
export const getAppointment = (id: number | string) => request(`${APPOINTMENTS_ROOT}/${id}/`);
export const createAppointment = (payload: Record<string, unknown>) =>
  request(`${APPOINTMENTS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateAppointment = (id: number | string, payload: Record<string, unknown>) =>
  request(`${APPOINTMENTS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchAppointment = (id: number | string, payload: Record<string, unknown>) =>
  request(`${APPOINTMENTS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteAppointment = (id: number | string) =>
  request(`${APPOINTMENTS_ROOT}/${id}/`, { method: 'DELETE' });
export const confirmAppointment = (id: number | string) =>
  request(`${APPOINTMENTS_ROOT}/${id}/confirm/`, { method: 'POST' });
export const completeAppointment = (id: number | string) =>
  request(`${APPOINTMENTS_ROOT}/${id}/complete/`, { method: 'POST' });
export const rejectAppointment = (id: number | string) =>
  request(`${APPOINTMENTS_ROOT}/${id}/reject/`, { method: 'POST' });

export const listSalonPlans = (params?: QueryParams) => request(withQuery(SALON_PLANS_ROOT, params));
export const getSalonPlan = (id: number | string) => request(`${SALON_PLANS_ROOT}/${id}/`);
export const createSalonPlan = (payload: Record<string, unknown>) =>
  request(`${SALON_PLANS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateSalonPlan = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SALON_PLANS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchSalonPlan = (id: number | string, payload: Record<string, unknown>) =>
  request(`${SALON_PLANS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteSalonPlan = (id: number | string) =>
  request(`${SALON_PLANS_ROOT}/${id}/`, { method: 'DELETE' });

export const listEventTypes = (params?: QueryParams) => request(withQuery(EVENT_TYPES_ROOT, params));
export const getEventType = (id: number | string) => request(`${EVENT_TYPES_ROOT}/${id}/`);
export const createEventType = (payload: Record<string, unknown>) =>
  request(`${EVENT_TYPES_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateEventType = (id: number | string, payload: Record<string, unknown>) =>
  request(`${EVENT_TYPES_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchEventType = (id: number | string, payload: Record<string, unknown>) =>
  request(`${EVENT_TYPES_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteEventType = (id: number | string) =>
  request(`${EVENT_TYPES_ROOT}/${id}/`, { method: 'DELETE' });

export const listEvents = (params?: QueryParams) => request(withQuery(EVENTS_ROOT, params));
export const getEvent = (id: number | string) => request(`${EVENTS_ROOT}/${id}/`);
export const createEvent = (payload: Record<string, unknown>) =>
  request(`${EVENTS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateEvent = (id: number | string, payload: Record<string, unknown>) =>
  request(`${EVENTS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchEvent = (id: number | string, payload: Record<string, unknown>) =>
  request(`${EVENTS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteEvent = (id: number | string) => request(`${EVENTS_ROOT}/${id}/`, { method: 'DELETE' });
export const startEvent = (id: number | string) => request(`${EVENTS_ROOT}/${id}/start/`, { method: 'POST' });
export const endEvent = (id: number | string) => request(`${EVENTS_ROOT}/${id}/end/`, { method: 'POST' });
export const cancelEvent = (id: number | string) => request(`${EVENTS_ROOT}/${id}/cancel/`, { method: 'POST' });

export const listEventHosts = (params?: QueryParams) => request(withQuery(EVENT_HOSTS_ROOT, params));
export const getEventHost = (id: number | string) => request(`${EVENT_HOSTS_ROOT}/${id}/`);
export const createEventHost = (payload: Record<string, unknown>) =>
  request(`${EVENT_HOSTS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateEventHost = (id: number | string, payload: Record<string, unknown>) =>
  request(`${EVENT_HOSTS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchEventHost = (id: number | string, payload: Record<string, unknown>) =>
  request(`${EVENT_HOSTS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteEventHost = (id: number | string) => request(`${EVENT_HOSTS_ROOT}/${id}/`, { method: 'DELETE' });

export const listInvitations = (params?: QueryParams) => request(withQuery(INVITATIONS_ROOT, params));
export const getInvitation = (id: number | string) => request(`${INVITATIONS_ROOT}/${id}/`);
export const createInvitation = (payload: Record<string, unknown>) =>
  request(`${INVITATIONS_ROOT}/`, { method: 'POST', body: JSON.stringify(payload) });
export const updateInvitation = (id: number | string, payload: Record<string, unknown>) =>
  request(`${INVITATIONS_ROOT}/${id}/`, { method: 'PUT', body: JSON.stringify(payload) });
export const patchInvitation = (id: number | string, payload: Record<string, unknown>) =>
  request(`${INVITATIONS_ROOT}/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
export const deleteInvitation = (id: number | string) => request(`${INVITATIONS_ROOT}/${id}/`, { method: 'DELETE' });
export const acceptInvitation = (id: number | string) =>
  request(`${INVITATIONS_ROOT}/${id}/accept/`, { method: 'POST' });
export const declineInvitation = (id: number | string) =>
  request(`${INVITATIONS_ROOT}/${id}/decline/`, { method: 'POST' });
