const CART_STORAGE_KEY = 'desakita_cart';

export function getCartItems() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCartItems(items) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function addToCart(product, quantity = 1) {
  if (!product || !product.id) return getCartItems();

  const items = getCartItems();
  const existingIndex = items.findIndex((item) => String(item.id) === String(product.id));

  const normalized = {
    id: product.id,
    slug: product.slug || '',
    name: product.name,
    price: Number(product.price || 0),
    unit: product.unit || 'pcs',
    image: product.image || (Array.isArray(product.images) ? product.images[0] : '') || '',
    category_name: product.category_name || '',
    umkm_id: product.umkm_id || 'umkm-lain',
    umkm_name: product.umkm_name || 'Toko UMKM DesaKita',
    umkm_slug: product.umkm_slug || '',
    umkm_location:
      [product.umkm_village, product.umkm_district].filter(Boolean).join(', ') ||
      product.umkm_location ||
      'Desa Lokal',
    umkm_phone: product.umkm_phone || '',
  };

  if (existingIndex >= 0) {
    items[existingIndex] = {
      ...items[existingIndex],
      ...normalized,
      quantity: items[existingIndex].quantity + quantity,
    };
  } else {
    items.push({
      ...normalized,
      quantity: Math.max(1, quantity),
      selected: true,
    });
  }

  saveCartItems(items);
  return items;
}

export function updateCartQuantity(productId, delta) {
  const items = getCartItems()
    .map((item) => {
      if (String(item.id) !== String(productId)) return item;
      const nextQty = item.quantity + delta;
      return nextQty > 0 ? { ...item, quantity: nextQty } : null;
    })
    .filter(Boolean);

  saveCartItems(items);
  return items;
}

export function removeFromCart(productId) {
  const items = getCartItems().filter((item) => String(item.id) !== String(productId));
  saveCartItems(items);
  return items;
}

export function toggleCartItemSelected(productId) {
  const items = getCartItems().map((item) =>
    String(item.id) === String(productId)
      ? { ...item, selected: !item.selected }
      : item
  );
  saveCartItems(items);
  return items;
}

export function setAllCartSelected(selected) {
  const items = getCartItems().map((item) => ({ ...item, selected }));
  saveCartItems(items);
  return items;
}

export function setStoreCartSelected(umkmKey, selected) {
  const items = getCartItems().map((item) => {
    const key = String(item.umkm_id || item.umkm_name);
    return key === String(umkmKey) ? { ...item, selected } : item;
  });
  saveCartItems(items);
  return items;
}

export function removeSelectedCartItems() {
  const remaining = getCartItems().filter((item) => item.selected === false);
  saveCartItems(remaining);
  return remaining;
}

export function clearCheckedOutItems() {
  const remaining = getCartItems().filter((item) => item.selected === false);
  saveCartItems(remaining);
  return remaining;
}
