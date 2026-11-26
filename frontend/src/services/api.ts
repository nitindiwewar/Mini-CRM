import type {
  AdminCreateUserPayload,
  AdminUpdateUserPayload,
  AdminUser,
  ApiErrorPayload,
  AuthResponse,
  BulkLeadUpdatePayload,
  Lead,
  LeadPayload,
  LeadSource,
  LeadStats,
  LeadStatus,
  UserOption,
  UserSummary,
} from '../types/crm';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'pulsecrm_auth_token';

export class ApiClientError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the server. Please verify the backend API is running.',
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errPayload = (data ?? {}) as ApiErrorPayload;
    throw new ApiClientError(
      errPayload.message || `Request failed with status ${response.status}`,
      response.status,
      errPayload.fieldErrors ?? {}
    );
  }

  return data as T;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  fullName: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
}

export async function fetchCurrentUser(): Promise<UserSummary> {
  return request<UserSummary>('/api/auth/me');
}

export async function logoutApi(): Promise<void> {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } catch {
    // Stateless JWT logout clears client credentials even if network call fails.
  }
}

export interface LeadQueryParams {
  search?: string;
  status?: LeadStatus | '';
  source?: LeadSource | '';
  assignedTo?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export async function fetchLeads(params: LeadQueryParams): Promise<Lead[]> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.status) query.set('status', params.status);
  if (params.source) query.set('source', params.source);
  if (params.assignedTo) query.set('assignedTo', params.assignedTo);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.sortDir) query.set('sortDir', params.sortDir);

  const qs = query.toString();
  return request<Lead[]>(`/api/leads${qs ? `?${qs}` : ''}`);
}

export async function fetchLeadStats(): Promise<LeadStats> {
  return request<LeadStats>('/api/leads/stats');
}

export async function createLead(payload: LeadPayload): Promise<Lead> {
  return request<Lead>('/api/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateLead(id: string, payload: LeadPayload): Promise<Lead> {
  return request<Lead>(`/api/leads/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function updateLeadStatus(id: string, leadStatus: LeadStatus): Promise<Lead> {
  return request<Lead>(`/api/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ leadStatus }),
  });
}

export async function deleteLead(id: string): Promise<void> {
  return request<void>(`/api/leads/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAssignees(): Promise<UserOption[]> {
  return request<UserOption[]>('/api/users/assignees');
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  return request<AdminUser[]>('/api/admin/users');
}

export async function createAdminUser(payload: AdminCreateUserPayload): Promise<AdminUser> {
  return request<AdminUser>('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUser(
  id: string,
  payload: AdminUpdateUserPayload
): Promise<AdminUser> {
  return request<AdminUser>(`/api/admin/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminUser(id: string): Promise<void> {
  return request<void>(`/api/admin/users/${id}`, {
    method: 'DELETE',
  });
}

export async function assignLeadOwner(
  leadId: string,
  assignedToUserId: string | null
): Promise<Lead> {
  return request<Lead>(`/api/admin/leads/${leadId}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedToUserId }),
  });
}

export async function bulkUpdateLeads(
  payload: BulkLeadUpdatePayload
): Promise<{ updatedCount: number }> {
  return request<{ updatedCount: number }>('/api/admin/leads/bulk-update', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function bulkDeleteLeads(
  leadIds: string[]
): Promise<{ deletedCount: number }> {
  return request<{ deletedCount: number }>('/api/admin/leads/bulk-delete', {
    method: 'POST',
    body: JSON.stringify({ leadIds }),
  });
}
