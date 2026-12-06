const pool = require('../config/db');
const { verifyToken } = require('../utils/jwt');

const SHIPPING_RATES = {
  reguler: { name: 'Kurir Desa / Reguler', price: 15000 },
  cepat: { name: 'Pengiriman Cepat / Kargo', price: 30000 },
};

const VOUCHERS = {
  DESAKITA: 15000,
  DESABERKAH15K: 15000,
  DESEMBERCERIA: 15000,
};

const PAYMENT_EXPIRY_MINUTES = 15;

function getOptionalUserId(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = verifyToken(authHeader.slice(7));
    return decoded?.id || null;
  } catch {
    return null;
  }
}

async function createCheckout(req, res) {
  const client = await pool.connect();

  try {
    const {
      items = [],
      address = {},
      shippingMethod = 'reguler',
      voucherCode = '',
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Keranjang belanja kosong.' });
    }

    if (!address.recipient || !address.phone || !address.street) {
      return res.status(400).json({ error: 'Alamat pengiriman belum lengkap.' });
    }

    const userId = getOptionalUserId(req);
    const productIds = items.map((i) => Number(i.id)).filter(Boolean);

    const dbProductsRes = await client.query(
      `
      SELECT p.id, p.name, p.price::float AS price, u.name AS umkm_name
      FROM products p
      JOIN umkm u ON u.id = p.umkm_id
      WHERE p.id = ANY($1::bigint[])
      `,
      [productIds]
    );

    const productMap = new Map(dbProductsRes.rows.map((p) => [String(p.id), p]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const rawItem of items) {
      const dbProd = productMap.get(String(rawItem.id));
      if (!dbProd) continue;
      const qty = Math.max(1, Number(rawItem.quantity || 1));
      const price = Math.round(Number(dbProd.price));
      const lineTotal = price * qty;
      subtotal += lineTotal;
      verifiedItems.push({
        id: Number(dbProd.id),
        product_name: dbProd.name,
        umkm_name: dbProd.umkm_name,
        price,
        quantity: qty,
        subtotal: lineTotal,
      });
    }

    if (verifiedItems.length === 0) {
      return res.status(400).json({ error: 'Produk di keranjang tidak ditemukan di database.' });
    }

    const shipping = SHIPPING_RATES[shippingMethod] || SHIPPING_RATES.reguler;
    const normalizedVoucher = voucherCode ? voucherCode.trim().toUpperCase() : '';
    const discountAmount = VOUCHERS[normalizedVoucher] || 0;
    const grossAmount = Math.max(1000, subtotal + shipping.price - discountAmount);

    const orderCode = `DK-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const fullAddress = [address.street, address.city, address.note]
      .filter(Boolean)
      .join(', ');

    await client.query('BEGIN');

    const insertedOrder = await client.query(
      `
      INSERT INTO orders (
        order_code, user_id, recipient_name, recipient_phone, shipping_address,
        shipping_method, shipping_cost, voucher_code, discount_amount, total_amount,
        payment_method, payment_status
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'QRIS DesaKita','pending')
      RETURNING id, order_code, total_amount::float AS total_amount, payment_method, payment_status, created_at
      `,
      [
        orderCode,
        userId,
        address.recipient,
        address.phone,
        fullAddress,
        shipping.name,
        shipping.price,
        normalizedVoucher || null,
        discountAmount,
        grossAmount,
      ]
    );

    const orderRow = insertedOrder.rows[0];

    const values = [];
    const placeholders = verifiedItems.map((it, idx) => {
      const base = idx * 7;
      values.push(
        orderRow.id,
        it.id,
        it.product_name,
        it.umkm_name,
        it.price,
        it.quantity,
        it.subtotal
      );
      return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7})`;
    });

    await client.query(
      `
      INSERT INTO order_items (
        order_id, product_id, product_name, umkm_name, price, quantity, subtotal
      )
      VALUES ${placeholders.join(', ')}
      `,
      values
    );

    await client.query('COMMIT');

    const createdAt = new Date(orderRow.created_at);
    const expiresAt = new Date(
      createdAt.getTime() + PAYMENT_EXPIRY_MINUTES * 60 * 1000
    ).toISOString();

    res.status(201).json({
      orderCode: orderRow.order_code,
      grandTotal: orderRow.total_amount,
      subtotal,
      shippingMethod: shipping.name,
      shippingCost: shipping.price,
      voucherCode: normalizedVoucher || null,
      discountAmount,
      paymentMethod: orderRow.payment_method,
      paymentStatus: orderRow.payment_status,
      recipient: address.recipient,
      createdAt: orderRow.created_at,
      expiresAt,
      items: verifiedItems,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    res.status(500).json({ error: err.message || 'Gagal memproses pesanan.' });
  } finally {
    client.release();
  }
}

async function confirmPayment(req, res) {
  try {
    const { orderCode } = req.params;
    const found = await pool.query(
      'SELECT order_code, payment_status FROM orders WHERE order_code = $1 LIMIT 1',
      [orderCode]
    );

    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    const currentStatus = found.rows[0].payment_status;
    if (currentStatus === 'paid') {
      return res.json({ order_code: orderCode, payment_status: 'paid' });
    }
    if (currentStatus !== 'pending' && currentStatus !== 'verifying') {
      return res.status(400).json({ error: 'Pesanan ini tidak dapat dikonfirmasi.' });
    }

    await pool.query(
      "UPDATE orders SET payment_status = 'verifying', updated_at = NOW() WHERE order_code = $1",
      [orderCode]
    );

    res.json({ order_code: orderCode, payment_status: 'verifying' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengonfirmasi pembayaran.', detail: err.message });
  }
}

async function getOrderStatus(req, res) {
  try {
    const { orderCode } = req.params;
    const result = await pool.query(
      `
      SELECT order_code, total_amount::float AS total_amount, payment_method, payment_status, created_at
      FROM orders
      WHERE order_code = $1
      LIMIT 1
      `,
      [orderCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengecek status pesanan.', detail: err.message });
  }
}

async function listOrders(req, res) {
  try {
    const userId = getOptionalUserId(req);
    const rawCodes = String(req.query.codes || '')
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 30);

    if (!userId && rawCodes.length === 0) {
      return res.json([]);
    }

    let whereSql = '';
    const params = [];

    if (userId && rawCodes.length > 0) {
      whereSql = 'WHERE o.user_id = $1 OR o.order_code = ANY($2::text[])';
      params.push(userId, rawCodes);
    } else if (userId) {
      whereSql = 'WHERE o.user_id = $1';
      params.push(userId);
    } else {
      whereSql = 'WHERE o.order_code = ANY($1::text[])';
      params.push(rawCodes);
    }

    const ordersRes = await pool.query(
      `
      SELECT
        o.id,
        o.order_code,
        o.recipient_name,
        o.recipient_phone,
        o.shipping_address,
        o.shipping_method,
        o.shipping_cost::float AS shipping_cost,
        o.voucher_code,
        o.discount_amount::float AS discount_amount,
        o.total_amount::float AS total_amount,
        o.payment_method,
        o.payment_status,
        o.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'product_name', oi.product_name,
              'umkm_name', oi.umkm_name,
              'price', oi.price::float,
              'quantity', oi.quantity,
              'subtotal', oi.subtotal::float
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      ${whereSql}
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 30
      `,
      params
    );

    res.json(ordersRes.rows);
  } catch (err) {
    res.status(500).json({ error: 'Gagal memuat daftar pesanan.', detail: err.message });
  }
}

async function cancelOrder(req, res) {
  try {
    const { orderCode } = req.params;
    const found = await pool.query(
      'SELECT order_code, payment_status FROM orders WHERE order_code = $1 LIMIT 1',
      [orderCode]
    );

    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    if (found.rows[0].payment_status !== 'pending') {
      return res.status(400).json({ error: 'Pesanan ini tidak dapat dibatalkan.' });
    }

    await pool.query(
      "UPDATE orders SET payment_status = 'failed', updated_at = NOW() WHERE order_code = $1",
      [orderCode]
    );

    res.json({ order_code: orderCode, payment_status: 'failed' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal membatalkan pesanan.', detail: err.message });
  }
}

module.exports = {
  createCheckout,
  confirmPayment,
  getOrderStatus,
  listOrders,
  cancelOrder,
};
