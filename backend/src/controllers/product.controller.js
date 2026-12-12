const pool = require("../config/db");

async function getProducts(req, res) {
  try {
    const {
      search,
      category,
      category_id,
      umkm_id,
      min_price,
      max_price,
      sort,
      exclude_id,
      exclude_umkm_id,
      limit,
    } = req.query;
    const conditions = [
      "p.moderation_status = 'approved'",
      "p.availability = 'available'",
      "u.status = 'active'",
    ];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(
        `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`,
      );
    }

    if (category) {
      params.push(category);
      conditions.push(`c.slug = $${params.length}`);
    }

    if (category_id) {
      params.push(Number(category_id));
      conditions.push(`p.category_id = $${params.length}`);
    }

    if (umkm_id) {
      params.push(Number(umkm_id));
      conditions.push(`p.umkm_id = $${params.length}`);
    }

    if (exclude_id !== undefined && exclude_id !== "") {
      params.push(Number(exclude_id));
      conditions.push(`p.id != $${params.length}`);
    }

    if (exclude_umkm_id !== undefined && exclude_umkm_id !== "") {
      params.push(Number(exclude_umkm_id));
      conditions.push(`p.umkm_id != $${params.length}`);
    }

    if (min_price !== undefined && min_price !== "") {
      params.push(Number(min_price));
      conditions.push(`p.price >= $${params.length}`);
    }

    if (max_price !== undefined && max_price !== "") {
      params.push(Number(max_price));
      conditions.push(`p.price <= $${params.length}`);
    }

    let orderBy = "p.is_featured DESC, p.created_at DESC"; // default
    if (sort === "price_asc") {
      orderBy = "p.price ASC";
    } else if (sort === "price_desc") {
      orderBy = "p.price DESC";
    } else if (sort === "newest") {
      orderBy = "p.created_at DESC";
    }

    let limitClause = "";
    if (limit !== undefined && limit !== "") {
      const parsedLimit = Number(limit);
      if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
        params.push(parsedLimit);
        limitClause = `LIMIT $${params.length}`;
      }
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
        p.stock,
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
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${orderBy}
      ${limitClause}
    `;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Gagal mengambil data produk", detail: err.message });
  }
}

async function getProductBySlug(req, res) {
  try {
    const { slug } = req.params;

    const productResult = await pool.query(
      `
      SELECT
        p.id,
        p.umkm_id,
        p.category_id,
        p.name,
        p.slug,
        p.description,
        p.price::float AS price,
        p.unit,
        p.stock,
        p.availability,
        p.is_featured,
        p.created_at,
        u.name AS umkm_name,
        u.slug AS umkm_slug,
        u.description AS umkm_description,
        u.address AS umkm_address,
        u.village AS umkm_village,
        u.district AS umkm_district,
        u.logo_path AS umkm_logo,
        c.name AS category_name,
        c.slug AS category_slug,
        uc.contact_value AS umkm_phone
      FROM products p
      JOIN umkm u ON u.id = p.umkm_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN LATERAL (
        SELECT contact_value
        FROM umkm_contacts
        WHERE umkm_id = u.id AND platform = 'whatsapp'
        ORDER BY is_primary DESC, id ASC
        LIMIT 1
      ) uc ON true
      WHERE p.slug = $1
        AND p.moderation_status = 'approved'
        AND u.status = 'active'
      LIMIT 1
      `,
      [slug],
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: "Produk tidak ditemukan." });
    }

    const product = productResult.rows[0];

    const imagesResult = await pool.query(
      `
      SELECT id, image_path, is_primary
      FROM product_images
      WHERE product_id = $1
      ORDER BY is_primary DESC, id ASC
      `,
      [product.id],
    );

    // Catat kunjungan produk untuk metrik Conversion Rate SIE (non-blocking)
    pool
      .query(
        `INSERT INTO umkm_interactions (umkm_id, product_id, interaction_type)
         VALUES ($1, $2, 'view_product')`,
        [product.umkm_id, product.id],
      )
      .catch(() => {});

    res.json({
      ...product,
      images: imagesResult.rows.map((img) => img.image_path),
    });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Gagal mengambil detail produk", detail: err.message });
  }
}

module.exports = {
  getProducts,
  getProductBySlug,
};
