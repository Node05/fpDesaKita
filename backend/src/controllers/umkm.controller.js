const crypto = require('crypto');
const pool = require('../config/db');
const { signToken } = require('../utils/jwt');

function slugifyStoreName(name) {
  const base = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  return base || `toko-${Date.now()}`;
}

async function getMyUmkm(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, name, slug, description, address, village, district, logo_path, status, created_at
       FROM umkm
       WHERE user_id = $1
       ORDER BY id DESC
       LIMIT 1`,
      [req.user.id]
    );

    const store = result.rows[0] || null;
    res.json({
      hasStore: Boolean(store),
      store,
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memeriksa data toko Anda.', detail: err.message });
  }
}

async function createMyUmkm(req, res) {
  const client = await pool.connect();
  try {
    const {
      name,
      category = '',
      whatsapp = '',
      address = '',
      village = '',
      district = '',
      description = '',
    } = req.body || {};

    const trimmedName = String(name || '').trim();
    const trimmedAddress = String(address || '').trim();
    const trimmedWhatsapp = String(whatsapp || '').trim();
    const trimmedCategory = String(category || '').trim();

    if (!trimmedName) {
      return res.status(400).json({ error: 'Nama toko wajib diisi.' });
    }
    if (!trimmedAddress) {
      return res.status(400).json({ error: 'Alamat toko wajib diisi.' });
    }
    if (!trimmedWhatsapp || !/^[0-9+\-\s]{9,18}$/.test(trimmedWhatsapp)) {
      return res.status(400).json({ error: 'Format nomor WhatsApp tidak valid.' });
    }

    await client.query('BEGIN');

    const existingStore = await client.query(
      'SELECT id, name, slug FROM umkm WHERE user_id = $1 LIMIT 1',
      [req.user.id]
    );
    if (existingStore.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: 'Akun Anda sudah memiliki toko UMKM terdaftar.',
        store: existingStore.rows[0],
      });
    }

    let slug = slugifyStoreName(trimmedName);
    const slugCheck = await client.query(
      'SELECT id FROM umkm WHERE slug = $1 LIMIT 1',
      [slug]
    );
    if (slugCheck.rows.length > 0) {
      slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const finalVillage = String(village || '').trim() || trimmedAddress.split(',')[0].trim().slice(0, 120) || 'DesaKita';
    const finalDescription =
      String(description || '').trim() ||
      (trimmedCategory ? `Usaha UMKM DesaKita di bidang ${trimmedCategory}.` : 'Mitra UMKM resmi DesaKita.');

    const inserted = await client.query(
      `INSERT INTO umkm (user_id, name, slug, description, address, village, district, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'active')
       RETURNING id, user_id, name, slug, description, address, village, district, status, created_at`,
      [
        req.user.id,
        trimmedName.slice(0, 160),
        slug.slice(0, 180),
        finalDescription,
        trimmedAddress,
        finalVillage,
        String(district || '').trim().slice(0, 120) || null,
      ]
    );

    const store = inserted.rows[0];

    await client.query(
      `INSERT INTO umkm_contacts (umkm_id, platform, contact_value, is_primary, is_verified)
       VALUES ($1, 'whatsapp', $2, true, false)`,
      [store.id, trimmedWhatsapp]
    );

    // Upgrade role pembeli -> penjual secara otomatis (admin tetap admin)
    const userRes = await client.query(
      `UPDATE users
       SET role = CASE WHEN role = 'pembeli' THEN 'penjual'::public.user_role ELSE role END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, name, email, role, is_active, created_at`,
      [req.user.id]
    );

    await client.query('COMMIT');

    const updatedUser = userRes.rows[0];
    const token = updatedUser.role === 'admin' ? undefined : signToken(updatedUser);

    return res.status(201).json({
      message: 'Toko UMKM berhasil didaftarkan!',
      store,
      user: updatedUser,
      ...(token ? { token } : {}),
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Gagal mendaftarkan toko UMKM.', detail: err.message });
  } finally {
    client.release();
  }
}

async function getActiveUmkm(req, res) {
  try {
    const { search } = req.query;
    const conditions = ["u.status = 'active'"];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(
        `(u.name ILIKE $${params.length} OR u.village ILIKE $${params.length} OR u.district ILIKE $${params.length})`
      );
    }

    const result = await pool.query(
      `
      SELECT
        u.id,
        u.name,
        u.slug,
        u.description,
        u.address,
        u.village,
        u.district,
        u.latitude,
        u.longitude,
        u.logo_path,
        uc.contact_value AS phone
      FROM umkm u
      LEFT JOIN LATERAL (
        SELECT contact_value
        FROM umkm_contacts
        WHERE umkm_id = u.id AND platform = 'whatsapp'
        ORDER BY is_primary DESC, id ASC
        LIMIT 1
      ) uc ON true
      WHERE ${conditions.join(' AND ')}
      ORDER BY u.id ASC
      `,
      params
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data UMKM', detail: err.message });
  }
}

async function getUmkmBySlug(req, res) {
  try {
    const { slug } = req.params;

    const umkmResult = await pool.query(
      `
      SELECT
        u.id,
        u.name,
        u.slug,
        u.description,
        u.address,
        u.village,
        u.district,
        u.latitude,
        u.longitude,
        u.logo_path,
        u.created_at,
        usr.name AS owner_name,
        uc.contact_value AS phone
      FROM umkm u
      JOIN users usr ON usr.id = u.user_id
      LEFT JOIN LATERAL (
        SELECT contact_value
        FROM umkm_contacts
        WHERE umkm_id = u.id AND platform = 'whatsapp'
        ORDER BY is_primary DESC, id ASC
        LIMIT 1
      ) uc ON true
      WHERE u.slug = $1 AND u.status = 'active'
      LIMIT 1
      `,
      [slug]
    );

    if (umkmResult.rows.length === 0) {
      return res.status(404).json({ error: 'Toko UMKM tidak ditemukan.' });
    }

    const umkm = umkmResult.rows[0];

    const [productsResult, hoursResult, contactsResult] = await Promise.all([
      pool.query(
        `
        SELECT
          p.id,
          p.name,
          p.slug,
          p.description,
          p.price::float AS price,
          p.unit,
          p.availability,
          p.is_featured,
          c.name AS category_name,
          c.slug AS category_slug,
          pi.image_path AS image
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
          AND p.moderation_status = 'approved'
          AND p.availability = 'available'
        ORDER BY p.is_featured DESC, p.created_at DESC
        `,
        [umkm.id]
      ),
      pool.query(
        `
        SELECT day_of_week, open_time, close_time, is_closed
        FROM umkm_operating_hours
        WHERE umkm_id = $1
        ORDER BY day_of_week ASC
        `,
        [umkm.id]
      ),
      pool.query(
        `
        SELECT platform, contact_value, is_primary
        FROM umkm_contacts
        WHERE umkm_id = $1
        ORDER BY is_primary DESC, id ASC
        `,
        [umkm.id]
      ),
    ]);

    // Catat kunjungan profil toko untuk metrik Conversion Rate SIE (non-blocking)
    pool
      .query(
        `INSERT INTO umkm_interactions (umkm_id, product_id, interaction_type)
         VALUES ($1, NULL, 'view_profile')`,
        [umkm.id]
      )
      .catch(() => {});

    res.json({
      ...umkm,
      products: productsResult.rows,
      operating_hours: hoursResult.rows,
      contacts: contactsResult.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil detail toko UMKM', detail: err.message });
  }
}

module.exports = {
  getActiveUmkm,
  getUmkmBySlug,
  getMyUmkm,
  createMyUmkm,
};
