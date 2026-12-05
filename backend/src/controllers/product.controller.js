const pool = require('../config/db');

async function getProducts(req, res) {
  try {
    const { search, category, umkm_id } = req.query;
    const conditions = [
      "p.moderation_status = 'approved'",
      "p.availability = 'available'",
      "u.status = 'active'",
    ];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`);
    }

    if (category) {
      params.push(category);
      conditions.push(`c.slug = $${params.length}`);
    }

    if (umkm_id) {
      params.push(umkm_id);
      conditions.push(`p.umkm_id = $${params.length}`);
    }

    const query = `
      SELECT
        p.id,
        p.umkm_id,
        p.category_id,
        p.name,
        p.slug,
        p.description,
        p.price::float AS price,
        p.unit,
        p.availability,
        p.is_featured,
        u.name AS umkm_name,
        u.slug AS umkm_slug,
        c.name AS category_name,
        c.slug AS category_slug,
        pi.image_path AS image
      FROM products p
      JOIN umkm u ON u.id = p.umkm_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN LATERAL (
        SELECT image_path
        FROM product_images
        WHERE product_id = p.id
        ORDER BY is_primary DESC, id ASC
        LIMIT 1
      ) pi ON true
      WHERE ${conditions.join(' AND ')}
      ORDER BY p.is_featured DESC, p.created_at DESC
    `;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data produk', detail: err.message });
  }
}

module.exports = {
  getProducts,
};
