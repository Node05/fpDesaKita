const API_BASE_URL = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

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
    if (
      response.status === 401 &&
      token &&
      !endpoint.startsWith('/api/auth/login') &&
      !endpoint.startsWith('/api/auth/admin/')
    ) {
      clearAuthSession();
    }
    const message = data?.error || data?.message || `Request gagal (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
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

export const getAdminChallenge = () => apiRequest('/api/auth/admin/challenge');

export const loginAdminStep1 = (payload) =>
  apiRequest('/api/auth/admin/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const verifyAdminOtp = (payload) =>
  apiRequest('/api/auth/admin/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const resendAdminOtp = (payload) =>
  apiRequest('/api/auth/admin/resend-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getCurrentUser = () => apiRequest('/api/auth/me');

export const updateUserProfile = (payload) =>
  apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const changePassword = (payload) =>
  apiRequest('/api/auth/password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteUserAccount = (payload) =>
  apiRequest('/api/auth/account', {
    method: 'DELETE',
    body: JSON.stringify(payload),
  });

// Product Reviews
export const getProductReviews = (productId) =>
  apiRequest(`/api/reviews/product/${productId}`);

export const getMyReviews = () => apiRequest('/api/reviews/my');

export const submitProductReview = (productId, payload) =>
  apiRequest(`/api/reviews/product/${productId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const deleteProductReview = (reviewId) =>
  apiRequest(`/api/reviews/${reviewId}`, {
    method: 'DELETE',
  });

// Public Catalog
export const getCategories = () => apiRequest('/api/categories');

export const getUmkm = () => apiRequest('/api/umkm');

export const getMyUmkm = () => apiRequest('/api/umkm/mine');

export const createMyUmkm = (payload) =>
  apiRequest('/api/umkm', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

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

export const getAdminSieAiBriefing = (payload = {}) =>
  apiRequest('/api/admin/sie/ai-briefing', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const cancelOrder = (orderCode, reason = '') =>
  apiRequest(`/api/payments/orders/${encodeURIComponent(orderCode)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });

export const verifyOrderPayment = (orderCode) =>
  apiRequest(`/api/payments/orders/${encodeURIComponent(orderCode)}/verify`, {
    method: 'POST',
  });

// Chat (Real-Time Buyer <-> Seller)
export const createOrGetChatConversation = (payload) =>
  apiRequest('/api/chat/conversations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getChatConversations = (q = '') => {
  const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return apiRequest(`/api/chat/conversations${query}`);
};

export const getChatMessages = (conversationId, { beforeId, limit = 30 } = {}) => {
  const sp = new URLSearchParams();
  if (beforeId) sp.set('beforeId', beforeId);
  if (limit) sp.set('limit', limit);
  const qs = sp.toString();
  return apiRequest(`/api/chat/conversations/${conversationId}/messages${qs ? `?${qs}` : ''}`);
};

export const sendChatMessage = (conversationId, payload) =>
  apiRequest(`/api/chat/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export async function uploadChatImage(conversationId, file, content = '') {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append('image', file);
  if (content.trim()) formData.append('content', content.trim());

  const response = await fetch(
    `${API_BASE_URL}/api/chat/conversations/${conversationId}/attachments`,
    {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Gagal mengunggah gambar (${response.status})`);
  }
  return data;
}

export const markChatRead = (conversationId) =>
  apiRequest(`/api/chat/conversations/${conversationId}/read`, {
    method: 'PATCH',
  });

export const getChatUnreadCount = () => apiRequest('/api/chat/unread-count');

// ==================== PORTAL UMKM SELLER ====================
export const getSellerDashboard = (period = '7d') =>
  apiRequest(`/api/umkm/mine/dashboard?period=${encodeURIComponent(period)}`);

export const updateMyUmkmStore = (payload) =>
  apiRequest('/api/umkm/mine', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const updateSellerOrderStatus = (orderId, fulfillment_status) =>
  apiRequest(`/api/umkm/mine/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ fulfillment_status }),
  });

export const requestEscrowWithdraw = (payload) =>
  apiRequest('/api/umkm/mine/withdraw', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getMyUmkmProducts = () => apiRequest('/api/umkm/mine/products');

export const createMyUmkmProduct = (payload) =>
  apiRequest('/api/umkm/mine/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateMyUmkmProduct = (productId, payload) =>
  apiRequest(`/api/umkm/mine/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteMyUmkmProduct = (productId) =>
  apiRequest(`/api/umkm/mine/products/${productId}`, {
    method: 'DELETE',
  });

export const loginWithGoogle = (credential) =>
  apiRequest('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });

export const confirmOrderReceived = (orderCode) =>
  apiRequest(`/api/payments/orders/${encodeURIComponent(orderCode)}/receive`, {
    method: 'PATCH',
  });

export async function uploadImageFile(file, folder = 'products') {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append('image', file);
  formData.append('folder', folder);

  const response = await fetch(`${API_BASE_URL}/api/uploads/image`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || 'Gagal mengunggah gambar.');
    err.status = response.status;
    throw err;
  }
  return data;
}
