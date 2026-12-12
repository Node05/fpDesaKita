const crypto = require('crypto');
const pool = require('../config/db');

function slugify(text, fallbackPrefix = 'item') {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  return base || `${fallbackPrefix}-${Date.now()}`;
}

async function resolveOwnerStore(client, userId) {
  const res = await client.query(
    `SELECT u.id, u.user_id, u.name, u.slug, u.description, u.address, u.village, u.district,
            u.logo_path, u.status, u.is_open, u.bank_name, u.bank_account_number,
            u.bank_account_holder, u.pickup_schedule, u.created_at,
            uc.contact_value AS whatsapp
     FROM umkm u
     LEFT JOIN LATERAL (
       SELECT contact_value
       FROM umkm_contacts
       WHERE umkm_id = u.id AND platform = 'whatsapp'
       ORDER BY is_primary DESC, id ASC
       LIMIT 1
     ) uc ON true
     WHERE u.user_id = $1
     ORDER BY u.id DESC
     LIMIT 1`,
    [userId]
  );
  return res.rows[0] || null;
}

async function getEscrowSummary(client, umkmId) {
  const [earnedRes, withdrawnRes] = await Promise.all([
    client.query(
      `SELECT COALESCE(SUM(oi.subtotal), 0)::numeric AS total_earned
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       WHERE p.umkm_id = $1 AND o.payment_status = 'paid'`,
      [umkmId]
    ),
    client.query(
      `SELECT COALESCE(SUM(amount), 0)::numeric AS total_withdrawn
       FROM escrow_payouts
       WHERE umkm_id = $1 AND status IN ('completed', 'pending')`,
      [umkmId]
    ),
  ]);

  const totalEarned = Number(earnedRes.rows[0]?.total_earned || 0);
  const totalWithdrawn = Number(withdrawnRes.rows[0]?.total_withdrawn || 0);
  const available = Math.max(0, totalEarned - totalWithdrawn);
  return { totalEarned, totalWithdrawn, available };
}

// GET /api/umkm/mine/dashboard?period=7d|30d
async function getSellerDashboard(req, res) {
  try {
    const store = await resolveOwnerStore(pool, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const period = req.query.period === '30d' ? '30d' : '7d';
    const days = period === '30d' ? 30 : 7;

    const [
      escrow,
      monthRevenueRes,
      productStatsRes,
      orderCountsRes,
      trendRes,
      topProductsRes,
      ordersRes,
      payoutsRes,
      hoursRes,
    ] = await Promise.all([
      getEscrowSummary(pool, store.id),
      pool.query(
        `SELECT
           COALESCE(SUM(CASE WHEN o.created_at >= date_trunc('month', NOW()) THEN oi.subtotal ELSE 0 END), 0)::numeric AS this_month,
           COALESCE(SUM(CASE WHEN o.created_at >= date_trunc('month', NOW() - INTERVAL '1 month')
                              AND o.created_at < date_trunc('month', NOW()) THEN oi.subtotal ELSE 0 END), 0)::numeric AS prev_month
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         JOIN products p ON p.id = oi.product_id
         WHERE p.umkm_id = $1 AND o.payment_status = 'paid'`,
        [store.id]
      ),
      pool.query(
        `SELECT
           COUNT(*) FILTER (WHERE availability = 'available')::int AS active_count,
           COUNT(*) FILTER (WHERE stock <= 10)::int AS low_stock_count,
           COUNT(*)::int AS total_count
         FROM products
         WHERE umkm_id = $1`,
        [store.id]
      ),
      pool.query(
        `SELECT
           COUNT(DISTINCT o.id) FILTER (WHERE o.fulfillment_status = 'perlu_diproses')::int AS pending_count,
           COUNT(DISTINCT o.id) FILTER (WHERE o.fulfillment_status = 'siap_kirim')::int AS ready_count,
           COUNT(DISTINCT o.id) FILTER (WHERE o.fulfillment_status IN ('dikirim', 'selesai'))::int AS completed_count
         FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
         JOIN products p ON p.id = oi.product_id
         WHERE p.umkm_id = $1 AND o.payment_status = 'paid'`,
        [store.id]
      ),
      pool.query(
        `WITH date_series AS (
           SELECT generate_series(
             CURRENT_DATE - ($2::int - 1) * INTERVAL '1 day',
             CURRENT_DATE,
             INTERVAL '1 day'
           )::date AS day
         ),
         daily_sales AS (
           SELECT
             o.created_at::date AS day,
             COALESCE(SUM(oi.subtotal), 0)::numeric AS revenue,
             COUNT(DISTINCT o.id)::int AS orders
           FROM orders o
           JOIN order_items oi ON oi.order_id = o.id
           JOIN products p ON p.id = oi.product_id
           WHERE p.umkm_id = $1
             AND o.payment_status = 'paid'
             AND o.created_at::date >= CURRENT_DATE - ($2::int - 1)
           GROUP BY o.created_at::date
         )
         SELECT
           ds.day,
           COALESCE(s.revenue, 0)::float AS revenue,
           COALESCE(s.orders, 0)::int AS orders
         FROM date_series ds
         LEFT JOIN daily_sales s ON s.day = ds.day
         ORDER BY ds.day ASC`,
        [store.id, days]
      ),
      pool.query(
        `SELECT
           p.id,
           p.name,
           p.price::float AS price,
           p.stock,
           COALESCE(SUM(oi.quantity), 0)::int AS sold,
           COALESCE(SUM(oi.subtotal), 0)::float AS revenue
         FROM products p
         LEFT JOIN order_items oi ON oi.product_id = p.id
         LEFT JOIN orders o ON o.id = oi.order_id AND o.payment_status = 'paid'
         WHERE p.umkm_id = $1
         GROUP BY p.id, p.name, p.price, p.stock
         ORDER BY revenue DESC, sold DESC, p.id ASC
         LIMIT 5`,
        [store.id]
      ),
      pool.query(
        `SELECT
           o.id,
           o.order_code,
           o.recipient_name,
           o.recipient_phone,
           o.shipping_address,
           o.shipping_method,
           o.payment_status,
           o.fulfillment_status,
           o.created_at,
           SUM(oi.subtotal)::float AS store_subtotal,
           json_agg(
             json_build_object(
               'product_id', oi.product_id,
               'product_name', oi.product_name,
               'quantity', oi.quantity,
               'price', oi.price::float,
               'subtotal', oi.subtotal::float,
               'image', (
                 SELECT pi.image_path
                 FROM product_images pi
                 WHERE pi.product_id = oi.product_id
                 ORDER BY pi.is_primary DESC, pi.id ASC
                 LIMIT 1
               )
             ) ORDER BY oi.id ASC
           ) AS items
         FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
         JOIN products p ON p.id = oi.product_id
         WHERE p.umkm_id = $1 AND o.payment_status = 'paid'
         GROUP BY o.id
         ORDER BY o.created_at DESC
         LIMIT 30`,
        [store.id]
      ),
      pool.query(
        `SELECT id, amount::float AS amount, bank_name, bank_account_number, bank_account_holder,
                status, reference_code, notes, created_at
         FROM escrow_payouts
         WHERE umkm_id = $1
         ORDER BY created_at DESC
         LIMIT 20`,
        [store.id]
      ),
      pool.query(
        `SELECT day_of_week, open_time, close_time, is_closed
         FROM umkm_operating_hours
         WHERE umkm_id = $1
         ORDER BY day_of_week ASC`,
        [store.id]
      ),
    ]);

    const thisMonth = Number(monthRevenueRes.rows[0]?.this_month || 0);
    const prevMonth = Number(monthRevenueRes.rows[0]?.prev_month || 0);
    const revenueGrowthPct =
      prevMonth > 0
        ? Number((((thisMonth - prevMonth) / prevMonth) * 100).toFixed(1))
        : thisMonth > 0
          ? 100
          : 0;

    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const salesTrend = trendRes.rows.map((row) => {
      const d = new Date(row.day);
      const label =
        period === '7d'
          ? dayNames[d.getDay()]
          : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      return {
        date: row.day,
        label,
        revenue: Number(row.revenue || 0),
        orders: Number(row.orders || 0),
      };
    });

    const totalTopRevenue = topProductsRes.rows.reduce((s, r) => s + Number(r.revenue || 0), 0);
    const topProducts = topProductsRes.rows.map((r) => ({
      ...r,
      share:
        totalTopRevenue > 0
          ? Math.round((Number(r.revenue || 0) / totalTopRevenue) * 100)
          : 0,
    }));

    return res.json({
      period,
      store: {
        ...store,
        operating_hours: hoursRes.rows,
      },
      kpi: {
        revenueThisMonth: thisMonth,
        revenuePrevMonth: prevMonth,
        revenueGrowthPct,
        pendingOrdersCount: orderCountsRes.rows[0]?.pending_count || 0,
        readyToShipCount: orderCountsRes.rows[0]?.ready_count || 0,
        completedOrdersCount: orderCountsRes.rows[0]?.completed_count || 0,
        activeProductsCount: productStatsRes.rows[0]?.active_count || 0,
        lowStockProductsCount: productStatsRes.rows[0]?.low_stock_count || 0,
        totalProductsCount: productStatsRes.rows[0]?.total_count || 0,
        escrowTotalEarned: escrow.totalEarned,
        escrowTotalWithdrawn: escrow.totalWithdrawn,
        escrowAvailable: escrow.available,
      },
      salesTrend,
      topProducts,
      orders: ordersRes.rows,
      payouts: payoutsRes.rows,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memuat dashboard toko.', detail: err.message });
  }
}

// PUT /api/umkm/mine
async function updateMyUmkm(req, res) {
  const client = await pool.connect();
  try {
    const store = await resolveOwnerStore(client, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const {
      name,
      description,
      address,
      village,
      district,
      is_open,
      whatsapp,
      bank_name,
      bank_account_number,
      bank_account_holder,
      pickup_schedule,
      logo_path,
    } = req.body || {};

    await client.query('BEGIN');

    const updatedRes = await client.query(
      `UPDATE umkm
       SET name = COALESCE(NULLIF(TRIM($1), ''), name),
           description = COALESCE($2, description),
           address = COALESCE(NULLIF(TRIM($3), ''), address),
           village = COALESCE(NULLIF(TRIM($4), ''), village),
           district = COALESCE($5, district),
           is_open = COALESCE($6, is_open),
           bank_name = COALESCE($7, bank_name),
           bank_account_number = COALESCE($8, bank_account_number),
           bank_account_holder = COALESCE($9, bank_account_holder),
           pickup_schedule = COALESCE(NULLIF(TRIM($10), ''), pickup_schedule),
           logo_path = COALESCE(NULLIF(TRIM($11), ''), logo_path),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $12
       RETURNING id, user_id, name, slug, description, address, village, district, logo_path,
                 status, is_open, bank_name, bank_account_number, bank_account_holder, pickup_schedule, updated_at`,
      [
        name ?? null,
        description !== undefined ? String(description).trim() : null,
        address ?? null,
        village ?? null,
        district !== undefined ? String(district).trim() || null : null,
        typeof is_open === 'boolean' ? is_open : null,
        bank_name !== undefined ? String(bank_name).trim() || null : null,
        bank_account_number !== undefined ? String(bank_account_number).trim() || null : null,
        bank_account_holder !== undefined ? String(bank_account_holder).trim() || null : null,
        pickup_schedule ?? null,
        logo_path ?? null,
        store.id,
      ]
    );

    if (whatsapp !== undefined && String(whatsapp).trim()) {
      const cleanWa = String(whatsapp).trim();
      const existingContact = await client.query(
        `SELECT id FROM umkm_contacts WHERE umkm_id = $1 AND platform = 'whatsapp' ORDER BY is_primary DESC, id ASC LIMIT 1`,
        [store.id]
      );
      if (existingContact.rows.length > 0) {
        await client.query(
          `UPDATE umkm_contacts SET contact_value = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [cleanWa, existingContact.rows[0].id]
        );
      } else {
        await client.query(
          `INSERT INTO umkm_contacts (umkm_id, platform, contact_value, is_primary, is_verified)
           VALUES ($1, 'whatsapp', $2, true, false)`,
          [store.id, cleanWa]
        );
      }
    }

    await client.query('COMMIT');

    const refreshed = await resolveOwnerStore(client, req.user.id);
    return res.json({
      message: 'Profil toko berhasil diperbarui.',
      store: refreshed || updatedRes.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Gagal memperbarui profil toko.', detail: err.message });
  } finally {
    client.release();
  }
}

// PATCH /api/umkm/mine/orders/:orderId/status
async function updateSellerOrderStatus(req, res) {
  try {
    const store = await resolveOwnerStore(pool, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const orderId = Number(req.params.orderId);
    const { fulfillment_status } = req.body || {};
    const allowed = ['perlu_diproses', 'siap_kirim', 'dikirim', 'selesai'];
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ error: 'ID pesanan tidak valid.' });
    }
    if (!allowed.includes(fulfillment_status)) {
      return res.status(400).json({ error: 'Status pengiriman tidak valid.' });
    }

    const ownershipCheck = await pool.query(
      `SELECT o.id, o.payment_status
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE o.id = $1 AND p.umkm_id = $2
       LIMIT 1`,
      [orderId, store.id]
    );

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan untuk toko Anda.' });
    }
    if (ownershipCheck.rows[0].payment_status !== 'paid') {
      return res.status(400).json({ error: 'Hanya pesanan yang sudah lunas yang dapat diproses.' });
    }

    const updated = await pool.query(
      `UPDATE orders
       SET fulfillment_status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, order_code, fulfillment_status, updated_at`,
      [fulfillment_status, orderId]
    );

    return res.json({
      message: 'Status pesanan berhasil diperbarui.',
      order: updated.rows[0],
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memperbarui status pesanan.', detail: err.message });
  }
}

// POST /api/umkm/mine/withdraw
async function requestEscrowWithdraw(req, res) {
  const client = await pool.connect();
  try {
    const store = await resolveOwnerStore(client, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    await client.query('BEGIN');
    const escrow = await getEscrowSummary(client, store.id);
    const requestedAmount = req.body?.amount ? Number(req.body.amount) : escrow.available;

    if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Nominal pencairan harus lebih dari Rp 0.' });
    }
    if (requestedAmount > escrow.available) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: `Nominal melebihi saldo escrow siap cair (Rp ${Math.round(escrow.available).toLocaleString('id-ID')}).`,
      });
    }

    const bankName = String(req.body?.bank_name || store.bank_name || 'Bank BRI').trim();
    const bankAccountNumber = String(
      req.body?.bank_account_number || store.bank_account_number || ''
    ).trim();
    const bankAccountHolder = String(
      req.body?.bank_account_holder || store.bank_account_holder || store.name
    ).trim();

    if (!bankAccountNumber) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'Nomor rekening tujuan wajib diisi (atau lengkapi di menu Kelola Toko).',
      });
    }

    const refCode = `WD-DK-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const inserted = await client.query(
      `INSERT INTO escrow_payouts
         (umkm_id, user_id, amount, bank_name, bank_account_number, bank_account_holder, status, reference_code, notes)
       VALUES ($1, $2, $3, $4, $5, $6, 'completed', $7, $8)
       RETURNING id, amount::float AS amount, bank_name, bank_account_number, bank_account_holder,
                 status, reference_code, notes, created_at`,
      [
        store.id,
        req.user.id,
        requestedAmount,
        bankName,
        bankAccountNumber,
        bankAccountHolder,
        refCode,
        String(req.body?.notes || 'Pencairan saldo escrow toko').trim(),
      ]
    );

    await client.query('COMMIT');

    const newEscrow = await getEscrowSummary(client, store.id);
    return res.status(201).json({
      message: 'Pencairan saldo escrow berhasil dicatat.',
      payout: inserted.rows[0],
      escrow: newEscrow,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Gagal memproses pencairan saldo.', detail: err.message });
  } finally {
    client.release();
  }
}

// GET /api/umkm/mine/products
async function getMyProducts(req, res) {
  try {
    const store = await resolveOwnerStore(pool, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const [productsRes, categoriesRes] = await Promise.all([
      pool.query(
        `SELECT
           p.id,
           p.name,
           p.slug,
           p.sku,
           p.description,
           p.price::float AS price,
           p.unit,
           p.stock,
           p.availability,
           p.moderation_status,
           p.category_id,
           c.name AS category_name,
           p.created_at,
           pi.image_path AS image,
           COALESCE((
             SELECT SUM(oi.quantity)
             FROM order_items oi
             JOIN orders o ON o.id = oi.order_id
             WHERE oi.product_id = p.id AND o.payment_status = 'paid'
           ), 0)::int AS sold
         FROM products p
         JOIN categories c ON c.id = p.category_id
         LEFT JOIN LATERAL (
           SELECT image_path
           FROM product_images
           WHERE product_id = p.id
           ORDER BY is_primary DESC, id ASC
           LIMIT 1
         ) pi ON true
         WHERE p.umkm_id = $1
         ORDER BY p.created_at DESC, p.id DESC`,
        [store.id]
      ),
      pool.query('SELECT id, name, slug FROM categories ORDER BY id ASC'),
    ]);

    return res.json({
      store,
      products: productsRes.rows,
      categories: categoriesRes.rows,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal mengambil daftar produk toko.', detail: err.message });
  }
}

// POST /api/umkm/mine/products
async function createMyProduct(req, res) {
  const client = await pool.connect();
  try {
    const store = await resolveOwnerStore(client, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const {
      name,
      category_id,
      price,
      unit = 'pcs',
      stock = 10,
      sku = '',
      description = '',
      availability = 'available',
      image = '',
    } = req.body || {};

    const cleanName = String(name || '').trim();
    const numericPrice = Number(price);
    const numericStock = Math.max(0, parseInt(stock, 10) || 0);
    const catId = Number(category_id);

    if (!cleanName) {
      return res.status(400).json({ error: 'Nama produk wajib diisi.' });
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ error: 'Harga produk harus lebih dari Rp 0.' });
    }
    if (!Number.isInteger(catId) || catId <= 0) {
      return res.status(400).json({ error: 'Kategori produk wajib dipilih.' });
    }

    await client.query('BEGIN');

    let slug = `${slugify(cleanName, 'produk')}-${store.id}`;
    const slugExists = await client.query('SELECT id FROM products WHERE slug = $1 LIMIT 1', [slug]);
    if (slugExists.rows.length > 0) {
      slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const adminRes = await client.query(
      "SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1"
    );
    const moderatorId = adminRes.rows[0]?.id || req.user.id;
    const finalAvailability = numericStock === 0 ? 'unavailable' : availability === 'unavailable' ? 'unavailable' : 'available';

    const inserted = await client.query(
      `INSERT INTO products
         (umkm_id, category_id, name, slug, description, price, unit, stock, sku, availability,
          moderation_status, moderated_by, moderated_at, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'approved', $11, CURRENT_TIMESTAMP, false)
       RETURNING id, name, slug, sku, description, price::float AS price, unit, stock, availability, category_id, created_at`,
      [
        store.id,
        catId,
        cleanName.slice(0, 180),
        slug.slice(0, 200),
        String(description || '').trim() || `Produk unggulan dari ${store.name}.`,
        numericPrice,
        String(unit || 'pcs').trim().slice(0, 40),
        numericStock,
        String(sku || '').trim().slice(0, 60) || null,
        finalAvailability,
        moderatorId,
      ]
    );

    const product = inserted.rows[0];
    const cleanImage = String(image || '').trim();
    if (cleanImage) {
      await client.query(
        `INSERT INTO product_images (product_id, image_path, is_primary) VALUES ($1, $2, true)`,
        [product.id, cleanImage]
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({
      message: 'Produk berhasil ditambahkan dan tayang di katalog.',
      product: { ...product, image: cleanImage || null, sold: 0 },
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Gagal menambahkan produk.', detail: err.message });
  } finally {
    client.release();
  }
}

// PUT /api/umkm/mine/products/:productId
async function updateMyProduct(req, res) {
  const client = await pool.connect();
  try {
    const store = await resolveOwnerStore(client, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const existingRes = await client.query(
      'SELECT id, umkm_id FROM products WHERE id = $1 AND umkm_id = $2 LIMIT 1',
      [productId, store.id]
    );
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan di toko Anda.' });
    }

    const { name, category_id, price, unit, stock, sku, description, availability, image } =
      req.body || {};

    await client.query('BEGIN');

    const numericStock = stock !== undefined ? Math.max(0, parseInt(stock, 10) || 0) : null;
    const finalAvailability =
      availability !== undefined
        ? availability === 'unavailable'
          ? 'unavailable'
          : 'available'
        : numericStock === 0
          ? 'unavailable'
          : null;

    const updated = await client.query(
      `UPDATE products
       SET name = COALESCE(NULLIF(TRIM($1), ''), name),
           category_id = COALESCE($2, category_id),
           price = COALESCE($3, price),
           unit = COALESCE(NULLIF(TRIM($4), ''), unit),
           stock = COALESCE($5, stock),
           sku = COALESCE($6, sku),
           description = COALESCE($7, description),
           availability = COALESCE($8::product_availability, availability),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 AND umkm_id = $10
       RETURNING id, name, slug, sku, description, price::float AS price, unit, stock, availability, category_id, updated_at`,
      [
        name ?? null,
        category_id ? Number(category_id) : null,
        price !== undefined && Number(price) > 0 ? Number(price) : null,
        unit ?? null,
        numericStock,
        sku !== undefined ? String(sku).trim() || null : null,
        description !== undefined ? String(description).trim() : null,
        finalAvailability,
        productId,
        store.id,
      ]
    );

    if (image !== undefined && String(image).trim()) {
      const cleanImg = String(image).trim();
      const imgExists = await client.query(
        'SELECT id FROM product_images WHERE product_id = $1 ORDER BY is_primary DESC, id ASC LIMIT 1',
        [productId]
      );
      if (imgExists.rows.length > 0) {
        await client.query('UPDATE product_images SET image_path = $1 WHERE id = $2', [
          cleanImg,
          imgExists.rows[0].id,
        ]);
      } else {
        await client.query(
          'INSERT INTO product_images (product_id, image_path, is_primary) VALUES ($1, $2, true)',
          [productId, cleanImg]
        );
      }
    }

    await client.query('COMMIT');
    return res.json({
      message: 'Produk berhasil diperbarui.',
      product: updated.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Gagal memperbarui produk.', detail: err.message });
  } finally {
    client.release();
  }
}

// DELETE /api/umkm/mine/products/:productId
async function deleteMyProduct(req, res) {
  try {
    const store = await resolveOwnerStore(pool, req.user.id);
    if (!store) {
      return res.status(404).json({ error: 'Toko UMKM Anda belum terdaftar.' });
    }

    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const orderRef = await pool.query(
      'SELECT id FROM order_items WHERE product_id = $1 LIMIT 1',
      [productId]
    );

    if (orderRef.rows.length > 0) {
      const archived = await pool.query(
        `UPDATE products
         SET availability = 'unavailable', stock = 0, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND umkm_id = $2
         RETURNING id, name`,
        [productId, store.id]
      );
      if (archived.rows.length === 0) {
        return res.status(404).json({ error: 'Produk tidak ditemukan di toko Anda.' });
      }
      return res.json({
        archived: true,
        message: 'Produk memiliki riwayat transaksi sehingga dinonaktifkan dari katalog.',
      });
    }

    const deleted = await pool.query(
      'DELETE FROM products WHERE id = $1 AND umkm_id = $2 RETURNING id, name',
      [productId, store.id]
    );
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan di toko Anda.' });
    }

    return res.json({
      archived: false,
      message: 'Produk berhasil dihapus permanen.',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal menghapus produk.', detail: err.message });
  }
}

module.exports = {
  getSellerDashboard,
  updateMyUmkm,
  updateSellerOrderStatus,
  requestEscrowWithdraw,
  getMyProducts,
  createMyProduct,
  updateMyProduct,
  deleteMyProduct,
};
