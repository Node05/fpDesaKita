const pool = require('../config/db');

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
};
