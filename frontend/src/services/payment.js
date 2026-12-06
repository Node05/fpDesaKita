const RECENT_ORDERS_KEY = 'desakita_recent_orders';

export function saveRecentOrderCode(orderCode) {
  if (!orderCode) return;
  try {
    const existing = getRecentOrderCodes();
    const updated = [orderCode, ...existing.filter((c) => c !== orderCode)].slice(0, 30);
    localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function getRecentOrderCodes() {
  try {
    const raw = localStorage.getItem(RECENT_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
