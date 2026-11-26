const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'minicrm_auth_token';

export class ApiClientError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;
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
    return undefined;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errPayload = data ?? {};
    throw new ApiClientError(
      errPayload.message || `Request failed with status ${response.status}`,
      response.status,
      errPayload.fieldErrors ?? {}
    );
  }

  return data;
}

export async function login(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(fullName, email, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
}

export async function fetchCurrentUser() {
  return request('/api/auth/me');
}

export async function logoutApi() {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } catch {
    // Stateless JWT logout clears client credentials even if network call fails.
  }
}

export async function fetchLeads(params) {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.status) query.set('status', params.status);
  if (params.source) query.set('source', params.source);
  if (params.assignedTo) query.set('assignedTo', params.assignedTo);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.sortDir) query.set('sortDir', params.sortDir);

  const qs = query.toString();
  return request(`/api/leads${qs ? `?${qs}` : ''}`);
}

export async function fetchLeadStats() {
  return request('/api/leads/stats');
}

export async function createLead(payload) {
  return request('/api/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateLead(id, payload) {
  return request(`/api/leads/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function updateLeadStatus(id, leadStatus) {
  return request(`/api/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ leadStatus }),
  });
}

export async function deleteLead(id) {
  return request(`/api/leads/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAssignees() {
  return request('/api/users/assignees');
}

export async function fetchAdminUsers() {
  return request('/api/admin/users');
}

export async function createAdminUser(payload) {
  return request('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUser(id, payload) {
  return request(`/api/admin/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminUser(id) {
  return request(`/api/admin/users/${id}`, {
    method: 'DELETE',
  });
}

export async function assignLeadOwner(leadId, assignedToUserId) {
  return request(`/api/leads/${leadId}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedToUserId }),
  });
}

export async function bulkUpdateLeads(payload) {
  return request('/api/admin/leads/bulk-update', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function bulkDeleteLeads(leadIds) {
  return request('/api/admin/leads/bulk-delete', {
    method: 'POST',
    body: JSON.stringify({ leadIds }),
  });
}
