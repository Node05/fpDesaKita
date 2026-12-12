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

  const parsedStock =
    product.stock !== undefined && product.stock !== null && Number.isFinite(Number(product.stock))
      ? Math.max(0, Number(product.stock))
      : null;

  const normalized = {
    id: product.id,
    slug: product.slug || '',
    name: product.name,
    price: Number(product.price || 0),
    unit: product.unit || 'pcs',
    stock: parsedStock,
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
    const rawNext = items[existingIndex].quantity + quantity;
    const clampedQty =
      parsedStock !== null && parsedStock > 0 ? Math.min(rawNext, parsedStock) : rawNext;
    items[existingIndex] = {
      ...items[existingIndex],
      ...normalized,
      quantity: clampedQty,
    };
  } else {
    const initialQty = Math.max(1, quantity);
    const clampedQty =
      parsedStock !== null && parsedStock > 0 ? Math.min(initialQty, parsedStock) : initialQty;
    items.push({
      ...normalized,
      quantity: clampedQty,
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
      const rawNext = item.quantity + delta;
      if (rawNext <= 0) return null;
      const maxStock =
        item.stock !== undefined && item.stock !== null && Number.isFinite(Number(item.stock))
          ? Number(item.stock)
          : null;
      const nextQty = maxStock !== null && maxStock > 0 ? Math.min(rawNext, maxStock) : rawNext;
      return { ...item, quantity: nextQty };
    })
    .filter(Boolean);

  saveCartItems(items);
  return items;
}

export function syncCartStocks(latestProducts = []) {
  if (!Array.isArray(latestProducts) || latestProducts.length === 0) return getCartItems();
  const stockById = new Map(
    latestProducts.map((p) => [
      String(p.id),
      {
        stock: Number.isFinite(Number(p.stock)) ? Math.max(0, Number(p.stock)) : null,
        price: Number(p.price || 0),
      },
    ])
  );

  const items = getCartItems().map((item) => {
    const fresh = stockById.get(String(item.id));
    if (!fresh) return item;
    const clampedQty =
      fresh.stock !== null && fresh.stock > 0
        ? Math.min(item.quantity, fresh.stock)
        : item.quantity;
    return {
      ...item,
      stock: fresh.stock,
      price: fresh.price > 0 ? fresh.price : item.price,
      quantity: clampedQty,
    };
  });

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
