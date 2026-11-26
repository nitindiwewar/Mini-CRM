const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'minicrm_auth_token';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    ME: '/api/auth/me',
    LOGOUT: '/api/auth/logout',
  },
  LEADS: {
    BASE: '/api/leads',
    STATS: '/api/leads/stats',
    BY_ID: (id) => `/api/leads/${id}`,
    STATUS: (id) => `/api/leads/${id}/status`,
    ASSIGN: (id) => `/api/leads/${id}/assign`,
  },
  USERS: {
    ASSIGNEES: '/api/users/assignees',
  },
  ADMIN: {
    USERS: '/api/admin/users',
    USER_BY_ID: (id) => `/api/admin/users/${id}`,
    BULK_UPDATE_LEADS: '/api/admin/leads/bulk-update',
    BULK_DELETE_LEADS: '/api/admin/leads/bulk-delete',
  },
  HEALTH: '/api/health',
};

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
  const data = contentType.includes('application/json') ? await response.json() : null;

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

const apiClient = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) =>
    request(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: (path, body) =>
    request(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  patch: (path, body) =>
    request(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  del: (path) => request(path, { method: 'DELETE' }),
};

export const authApi = {
  login: (email, password) =>
    apiClient.post(API_ENDPOINTS.AUTH.LOGIN, { email, password }),
  register: (fullName, email, password) =>
    apiClient.post(API_ENDPOINTS.AUTH.REGISTER, { fullName, email, password }),
  me: () => apiClient.get(API_ENDPOINTS.AUTH.ME),
  logout: async () => {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Stateless JWT logout clears client credentials even if network call fails.
    }
  },
};

export const leadsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status) query.set('status', params.status);
    if (params.source) query.set('source', params.source);
    if (params.assignedTo) query.set('assignedTo', params.assignedTo);
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortDir) query.set('sortDir', params.sortDir);

    const qs = query.toString();
    return apiClient.get(`${API_ENDPOINTS.LEADS.BASE}${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => apiClient.get(API_ENDPOINTS.LEADS.BY_ID(id)),
  getStats: () => apiClient.get(API_ENDPOINTS.LEADS.STATS),
  create: (payload) => apiClient.post(API_ENDPOINTS.LEADS.BASE, payload),
  update: (id, payload) => apiClient.put(API_ENDPOINTS.LEADS.BY_ID(id), payload),
  updateStatus: (id, leadStatus) =>
    apiClient.patch(API_ENDPOINTS.LEADS.STATUS(id), { leadStatus }),
  assignOwner: (leadId, assignedToUserId) =>
    apiClient.patch(API_ENDPOINTS.LEADS.ASSIGN(leadId), { assignedToUserId }),
  remove: (id) => apiClient.del(API_ENDPOINTS.LEADS.BY_ID(id)),
};

export const usersApi = {
  listAssignees: () => apiClient.get(API_ENDPOINTS.USERS.ASSIGNEES),
};

export const adminApi = {
  listUsers: () => apiClient.get(API_ENDPOINTS.ADMIN.USERS),
  createUser: (payload) => apiClient.post(API_ENDPOINTS.ADMIN.USERS, payload),
  updateUser: (id, payload) =>
    apiClient.put(API_ENDPOINTS.ADMIN.USER_BY_ID(id), payload),
  deleteUser: (id) => apiClient.del(API_ENDPOINTS.ADMIN.USER_BY_ID(id)),
  bulkUpdateLeads: (payload) =>
    apiClient.patch(API_ENDPOINTS.ADMIN.BULK_UPDATE_LEADS, payload),
  bulkDeleteLeads: (leadIds) =>
    apiClient.post(API_ENDPOINTS.ADMIN.BULK_DELETE_LEADS, { leadIds }),
};

export const healthApi = {
  check: () => apiClient.get(API_ENDPOINTS.HEALTH),
};

// Named exports preserved for direct imports across components.
export const login = authApi.login;
export const register = authApi.register;
export const fetchCurrentUser = authApi.me;
export const logoutApi = authApi.logout;
export const fetchLeads = leadsApi.list;
export const fetchLeadById = leadsApi.getById;
export const fetchLeadStats = leadsApi.getStats;
export const createLead = leadsApi.create;
export const updateLead = leadsApi.update;
export const updateLeadStatus = leadsApi.updateStatus;
export const assignLeadOwner = leadsApi.assignOwner;
export const deleteLead = leadsApi.remove;
export const fetchAssignees = usersApi.listAssignees;
export const fetchAdminUsers = adminApi.listUsers;
export const createAdminUser = adminApi.createUser;
export const updateAdminUser = adminApi.updateUser;
export const deleteAdminUser = adminApi.deleteUser;
export const bulkUpdateLeads = adminApi.bulkUpdateLeads;
export const bulkDeleteLeads = adminApi.bulkDeleteLeads;
export const checkHealth = healthApi.check;
