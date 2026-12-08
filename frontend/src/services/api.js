const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const TOKEN_STORAGE_KEY = 'desakita_token';
const USER_STORAGE_KEY = 'desakita_user';

export function saveAuthSession({ token, user }) {
  if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
  if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { headers = {}, ...restOptions } = options;
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...restOptions,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token && !endpoint.startsWith('/api/auth/login')) {
      clearAuthSession();
    }
    const message = data?.error || data?.message || `Request gagal (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

// Auth
export const registerUser = (payload) =>
  apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getCurrentUser = () => apiRequest('/api/auth/me');

export const changePassword = (payload) =>
  apiRequest('/api/auth/password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

// Public Catalog
export const getCategories = () => apiRequest('/api/categories');

export const getUmkm = () => apiRequest('/api/umkm');

export const getUmkmBySlug = (slug) =>
  apiRequest(`/api/umkm/${encodeURIComponent(slug)}`);

export const getProducts = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });
  const query = searchParams.toString();
  return apiRequest(`/api/products${query ? `?${query}` : ''}`);
};

export const getProductBySlug = (slug) =>
  apiRequest(`/api/products/${encodeURIComponent(slug)}`);

// Payments (Midtrans Snap)
export const createPaymentCheckout = (payload) =>
  apiRequest('/api/payments/checkout', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const confirmOrderPayment = (orderCode) =>
  apiRequest(`/api/payments/orders/${encodeURIComponent(orderCode)}/confirm`, {
    method: 'POST',
  });

export const getPaymentStatus = (orderCode) =>
  apiRequest(`/api/payments/status/${encodeURIComponent(orderCode)}`);

export const getOrders = (codes = []) => {
  const query =
    codes.length > 0 ? `?codes=${encodeURIComponent(codes.join(','))}` : '';
  return apiRequest(`/api/payments/orders${query}`);
};

export const getAdminOrders = () => apiRequest('/api/payments/orders?all=true');

export const getAdminSie = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });
  const query = searchParams.toString();
  return apiRequest(`/api/admin/sie${query ? `?${query}` : ''}`);
};

export const getAdminSieDrilldown = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });
  const query = searchParams.toString();
  return apiRequest(`/api/admin/sie/drilldown${query ? `?${query}` : ''}`);
};

export const logAdminSieExport = (payload) =>
  apiRequest('/api/admin/sie/export-log', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const cancelOrder = (orderCode) =>
  apiRequest(`/api/payments/orders/${encodeURIComponent(orderCode)}/cancel`, {
    method: 'POST',
  });

export const verifyOrderPayment = (orderCode) =>
  apiRequest(`/api/payments/orders/${encodeURIComponent(orderCode)}/verify`, {
    method: 'POST',
  });
