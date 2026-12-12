const crypto = require('crypto');
const pool = require('../config/db');
const { ROLES } = require('../config/roles');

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

function getCoreApiBaseUrl() {
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';
  return isProduction
    ? 'https://api.midtrans.com/v2'
    : 'https://api.sandbox.midtrans.com/v2';
}

function getGatewayAuthHeader() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    throw new Error('Konfigurasi layanan pembayaran belum tersedia.');
  }
  return `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;
}

function mapGatewayStatus(transactionStatus, fraudStatus) {
  if (transactionStatus === 'capture') {
    return fraudStatus === 'accept' ? 'paid' : 'pending';
  }
  if (transactionStatus === 'settlement') return 'paid';
  if (transactionStatus === 'pending') return 'pending';
  if (transactionStatus === 'expire') return 'expired';
  if (transactionStatus === 'cancel' || transactionStatus === 'deny') return 'failed';
  return 'pending';
}

async function fetchGatewayStatus(orderCode) {
  if (!process.env.MIDTRANS_SERVER_KEY) return null;
  try {
    const res = await fetch(
      `${getCoreApiBaseUrl()}/${encodeURIComponent(orderCode)}/status`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: getGatewayAuthHeader(),
        },
      }
    );
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.transaction_status) return null;
    return mapGatewayStatus(data.transaction_status, data.fraud_status);
  } catch {
    return null;
  }
}

async function markOrderPaidAndDeductStock(orderCode) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ordRes = await client.query(
      'SELECT id, payment_status, stock_deducted FROM orders WHERE order_code = $1 FOR UPDATE',
      [orderCode]
    );
    if (ordRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return false;
    }

    const ord = ordRes.rows[0];
    await client.query(
      "UPDATE orders SET payment_status = 'paid', updated_at = NOW() WHERE id = $1",
      [ord.id]
    );

    if (!ord.stock_deducted) {
      const itemsRes = await client.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = $1 AND product_id IS NOT NULL',
        [ord.id]
      );
      for (const item of itemsRes.rows) {
        await client.query(
          `UPDATE products
           SET stock = GREATEST(0, stock - $1),
               availability = CASE
                 WHEN GREATEST(0, stock - $1) = 0 THEN 'unavailable'::product_availability
                 ELSE availability
               END,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $2`,
          [item.quantity, item.product_id]
        );
      }
      await client.query('UPDATE orders SET stock_deducted = true WHERE id = $1', [ord.id]);
    }

    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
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

    const userId = req.user.id;
    const productIds = items.map((i) => Number(i.id)).filter(Boolean);

    const dbProductsRes = await client.query(
      `
      SELECT p.id, p.name, p.price::float AS price, p.stock, p.availability, u.name AS umkm_name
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
      if (dbProd.availability !== 'available' || Number(dbProd.stock) < qty) {
        return res.status(400).json({
          error: `Stok "${dbProd.name}" tidak mencukupi (tersisa ${dbProd.stock}).`,
        });
      }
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

    // Item details untuk Core API (total item_details harus sama persis dengan gross_amount)
    const itemDetails = verifiedItems.map((it) => ({
      id: String(it.id),
      price: it.price,
      quantity: it.quantity,
      name: it.product_name.slice(0, 50),
    }));

    if (shipping.price > 0) {
      itemDetails.push({
        id: `SHIP-${shippingMethod}`,
        price: shipping.price,
        quantity: 1,
        name: shipping.name,
      });
    }

    if (discountAmount > 0) {
      itemDetails.push({
        id: `VOUCHER-${normalizedVoucher}`,
        price: -discountAmount,
        quantity: 1,
        name: `Voucher ${normalizedVoucher}`,
      });
    }

    // Request QRIS asli ke Midtrans Core API (/v2/charge)
    const chargePayload = {
      payment_type: 'gopay',
      transaction_details: {
        order_id: orderCode,
        gross_amount: grossAmount,
      },
      item_details: itemDetails,
      customer_details: {
        first_name: address.recipient,
        email: req.user.email || undefined,
        phone: address.phone,
        shipping_address: {
          first_name: address.recipient,
          phone: address.phone,
          address: fullAddress.slice(0, 200),
        },
      },
      custom_expiry: {
        expiry_duration: PAYMENT_EXPIRY_MINUTES,
        unit: 'minute',
      },
    };

    const gatewayRes = await fetch(`${getCoreApiBaseUrl()}/charge`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: getGatewayAuthHeader(),
      },
      body: JSON.stringify(chargePayload),
    });

    const gatewayData = await gatewayRes.json().catch(() => null);

    if (
      !gatewayRes.ok ||
      (gatewayData?.status_code && !['200', '201'].includes(String(gatewayData.status_code)))
    ) {
      return res.status(502).json({
        error: 'Layanan pembayaran QRIS sedang sibuk. Silakan coba beberapa saat lagi.',
      });
    }

    const qrAction = Array.isArray(gatewayData?.actions)
      ? gatewayData.actions.find((a) => a.name === 'generate-qr-code') ||
      gatewayData.actions.find((a) => a.name === 'generate-qr-code-v2')
      : null;

    const qrisUrl = qrAction?.url || null;
    const qrisString = gatewayData?.qr_string || null;

    await client.query('BEGIN');

    const insertedOrder = await client.query(
      `
      INSERT INTO orders (
        order_code, user_id, recipient_name, recipient_phone, shipping_address,
        shipping_method, shipping_cost, voucher_code, discount_amount, total_amount,
        payment_method, payment_status, qris_url, qris_string
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'QRIS DesaKita','pending',$11,$12)
      RETURNING id, order_code, total_amount::float AS total_amount, payment_method, payment_status, qris_url, qris_string, created_at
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
        qrisUrl,
        qrisString,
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
      qrisUrl: orderRow.qris_url,
      qrisString: orderRow.qris_string,
      recipient: address.recipient,
      createdAt: orderRow.created_at,
      expiresAt,
      items: verifiedItems,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => { });
    res.status(500).json({ error: err.message || 'Gagal memproses pesanan.' });
  } finally {
    client.release();
  }
}

async function confirmPayment(req, res) {
  try {
    const { orderCode } = req.params;
    const found = await pool.query(
      'SELECT order_code, user_id, payment_status FROM orders WHERE order_code = $1 LIMIT 1',
      [orderCode]
    );

    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    const order = found.rows[0];
    if (
      req.user.role !== ROLES.ADMIN &&
      order.user_id &&
      String(order.user_id) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: 'Anda tidak berhak mengubah pesanan ini.' });
    }

    if (order.payment_status === 'paid') {
      return res.json({ order_code: orderCode, payment_status: 'paid' });
    }

    // Cek status pembayaran riil langsung ke payment gateway
    const syncedStatus = await fetchGatewayStatus(orderCode);
    const nextStatus = syncedStatus || order.payment_status;

    if (nextStatus !== order.payment_status) {
      if (nextStatus === 'paid') {
        await markOrderPaidAndDeductStock(orderCode);
      } else {
        await pool.query(
          'UPDATE orders SET payment_status = $1, updated_at = NOW() WHERE order_code = $2',
          [nextStatus, orderCode]
        );
      }
    }

    res.json({
      order_code: orderCode,
      payment_status: nextStatus,
      message:
        nextStatus === 'paid'
          ? 'Pembayaran berhasil terkonfirmasi.'
          : 'Pembayaran belum terdeteksi. Selesaikan scan QRIS lalu klik Cek Status.',
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memeriksa pembayaran.', detail: err.message });
  }
}

async function verifyPaymentByAdmin(req, res) {
  try {
    const { orderCode } = req.params;
    const found = await pool.query(
      'SELECT order_code, payment_status FROM orders WHERE order_code = $1 LIMIT 1',
      [orderCode]
    );

    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    await markOrderPaidAndDeductStock(orderCode);

    res.json({
      message: 'Pembayaran berhasil diverifikasi oleh admin.',
      order_code: orderCode,
      payment_status: 'paid',
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memverifikasi pembayaran.', detail: err.message });
  }
}

async function handleWebhook(req, res) {
  try {
    const {
      order_id: orderCode,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: transactionStatus,
      fraud_status: fraudStatus,
    } = req.body || {};

    const secretKey =
      process.env.MIDTRANS_SIGNATURE_KEY || process.env.MIDTRANS_SERVER_KEY;

    if (!orderCode || !signatureKey || !secretKey) {
      return res.status(400).json({ error: 'Payload webhook tidak valid.' });
    }

    const expectedSignature = crypto
      .createHash('sha512')
      .update(`${orderCode}${statusCode}${grossAmount}${secretKey}`)
      .digest('hex');

    if (expectedSignature !== signatureKey) {
      return res.status(403).json({ error: 'Signature key tidak cocok.' });
    }

    const nextStatus = mapGatewayStatus(transactionStatus, fraudStatus);

    if (nextStatus === 'paid') {
      await markOrderPaidAndDeductStock(orderCode);
    } else {
      await pool.query(
        'UPDATE orders SET payment_status = $1, updated_at = NOW() WHERE order_code = $2',
        [nextStatus, orderCode]
      );
    }

    res.json({ received: true, orderCode, paymentStatus: nextStatus });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memproses notifikasi pembayaran', detail: err.message });
  }
}

async function getOrderStatus(req, res) {
  try {
    const { orderCode } = req.params;
    const result = await pool.query(
      `
      SELECT order_code, user_id, total_amount::float AS total_amount, payment_method, payment_status, qris_url, qris_string, created_at
      FROM orders
      WHERE order_code = $1
      LIMIT 1
      `,
      [orderCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    let order = result.rows[0];
    if (
      req.user.role !== ROLES.ADMIN &&
      order.user_id &&
      String(order.user_id) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: 'Anda tidak berhak melihat pesanan ini.' });
    }

    if (order.payment_status === 'pending' || order.payment_status === 'verifying') {
      const synced = await fetchGatewayStatus(orderCode);
      if (synced && synced !== order.payment_status) {
        if (synced === 'paid') {
          await markOrderPaidAndDeductStock(orderCode);
        } else {
          await pool.query(
            'UPDATE orders SET payment_status = $1, updated_at = NOW() WHERE order_code = $2',
            [synced, orderCode]
          );
        }
        order = { ...order, payment_status: synced };
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengecek status pesanan.', detail: err.message });
  }
}

async function listOrders(req, res) {
  try {
    const userId = req.user.id;
    const isAdminAll = req.user.role === ROLES.ADMIN && req.query.all === 'true';

    const whereSql = isAdminAll ? '' : 'WHERE o.user_id = $1';
    const params = isAdminAll ? [] : [userId];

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
        o.fulfillment_status,
        o.cancel_reason,
        o.qris_url,
        o.qris_string,
        o.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'product_name', oi.product_name,
              'product_slug', p.slug,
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
      LEFT JOIN products p ON p.id = oi.product_id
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
      'SELECT order_code, user_id, payment_status FROM orders WHERE order_code = $1 LIMIT 1',
      [orderCode]
    );

    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    const order = found.rows[0];
    if (
      req.user.role !== ROLES.ADMIN &&
      order.user_id &&
      String(order.user_id) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: 'Anda tidak berhak membatalkan pesanan ini.' });
    }

    if (order.payment_status !== 'pending') {
      return res.status(400).json({ error: 'Pesanan ini tidak dapat dibatalkan.' });
    }

    // Batalkan juga di payment gateway (best-effort)
    if (process.env.MIDTRANS_SERVER_KEY) {
      try {
        await fetch(`${getCoreApiBaseUrl()}/${encodeURIComponent(orderCode)}/cancel`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: getGatewayAuthHeader(),
          },
        });
      } catch {
        // Abaikan jika gagal sementara
      }
    }

    const cancelReason = String(req.body?.reason || '').trim().slice(0, 160) || null;

    await pool.query(
      "UPDATE orders SET payment_status = 'failed', cancel_reason = $1, updated_at = NOW() WHERE order_code = $2",
      [cancelReason, orderCode]
    );

    res.json({
      order_code: orderCode,
      payment_status: 'failed',
      cancel_reason: cancelReason,
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal membatalkan pesanan.', detail: err.message });
  }
}

async function confirmOrderReceived(req, res) {
  try {
    const { orderCode } = req.params;
    const found = await pool.query(
      'SELECT id, order_code, user_id, payment_status, fulfillment_status FROM orders WHERE order_code = $1 LIMIT 1',
      [orderCode]
    );

    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    }

    const order = found.rows[0];
    if (
      req.user.role !== ROLES.ADMIN &&
      order.user_id &&
      String(order.user_id) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: 'Anda tidak berhak mengonfirmasi pesanan ini.' });
    }

    if (order.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Hanya pesanan yang sudah lunas yang dapat dikonfirmasi diterima.' });
    }

    await pool.query(
      "UPDATE orders SET fulfillment_status = 'selesai', updated_at = NOW() WHERE id = $1",
      [order.id]
    );

    res.json({
      message: 'Pesanan berhasil dikonfirmasi telah diterima.',
      order_code: orderCode,
      fulfillment_status: 'selesai',
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengonfirmasi penerimaan pesanan.', detail: err.message });
  }
}

module.exports = {
  createCheckout,
  confirmPayment,
  verifyPaymentByAdmin,
  handleWebhook,
  getOrderStatus,
  listOrders,
  cancelOrder,
  confirmOrderReceived,
};
