const pool = require('../config/db');

async function getProductReviews(req, res) {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const [reviewsRes, summaryRes] = await Promise.all([
      pool.query(
        `SELECT
           r.id,
           r.product_id,
           r.user_id,
           r.order_id,
           r.rating,
           r.comment,
           r.created_at,
           r.updated_at,
           u.name AS reviewer_name
         FROM product_reviews r
         JOIN users u ON u.id = r.user_id
         WHERE r.product_id = $1
         ORDER BY r.updated_at DESC, r.id DESC
         LIMIT 50`,
        [productId]
      ),
      pool.query(
        `SELECT
           COUNT(*)::int AS total_reviews,
           COALESCE(ROUND(AVG(rating)::numeric, 1), 0)::float AS average_rating,
           COUNT(*) FILTER (WHERE rating = 5)::int AS star_5,
           COUNT(*) FILTER (WHERE rating = 4)::int AS star_4,
           COUNT(*) FILTER (WHERE rating = 3)::int AS star_3,
           COUNT(*) FILTER (WHERE rating = 2)::int AS star_2,
           COUNT(*) FILTER (WHERE rating = 1)::int AS star_1
         FROM product_reviews
         WHERE product_id = $1`,
        [productId]
      ),
    ]);

    const s = summaryRes.rows[0];
    return res.json({
      summary: {
        totalReviews: s.total_reviews,
        averageRating: s.average_rating,
        distribution: {
          5: s.star_5,
          4: s.star_4,
          3: s.star_3,
          2: s.star_2,
          1: s.star_1,
        },
      },
      reviews: reviewsRes.rows.map((r) => ({
        id: Number(r.id),
        productId: Number(r.product_id),
        userId: Number(r.user_id),
        verifiedPurchase: Boolean(r.order_id),
        rating: Number(r.rating),
        comment: r.comment,
        reviewerName: r.reviewer_name,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Gagal mengambil ulasan produk.',
      detail: err.message,
    });
  }
}

async function getMyReviews(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         r.id,
         r.product_id,
         r.order_id,
         r.rating,
         r.comment,
         r.created_at,
         r.updated_at,
         p.name AS product_name,
         p.slug AS product_slug
       FROM product_reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.user_id = $1
       ORDER BY r.updated_at DESC`,
      [req.user.id]
    );

    return res.json({
      reviews: result.rows.map((r) => ({
        id: Number(r.id),
        productId: Number(r.product_id),
        productName: r.product_name,
        productSlug: r.product_slug,
        verifiedPurchase: Boolean(r.order_id),
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Gagal mengambil daftar ulasan Anda.',
      detail: err.message,
    });
  }
}

async function upsertProductReview(req, res) {
  try {
    const productId = Number(req.params.productId);
    const { rating, comment = '' } = req.body || {};

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating wajib berupa angka 1 sampai 5.' });
    }

    const cleanedComment = String(comment || '').trim();
    if (cleanedComment.length > 1000) {
      return res.status(400).json({ error: 'Ulasan maksimal 1000 karakter.' });
    }

    const productCheck = await pool.query(
      'SELECT id FROM products WHERE id = $1',
      [productId]
    );
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    // Cek apakah user pernah membeli produk ini (pesanan lunas)
    const verifiedOrderRes = await pool.query(
      `SELECT o.id
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = $1
         AND o.payment_status = 'paid'
         AND oi.product_id = $2
       ORDER BY o.created_at DESC
       LIMIT 1`,
      [req.user.id, productId]
    );

    const verifiedOrderId = verifiedOrderRes.rows[0]?.id || null;
    if (!verifiedOrderId) {
      return res.status(403).json({
        error: 'Ulasan hanya dapat ditulis setelah Anda membeli dan menerima produk ini.',
      });
    }

    const saved = await pool.query(
      `INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (product_id, user_id)
       DO UPDATE SET
         rating = EXCLUDED.rating,
         comment = EXCLUDED.comment,
         order_id = COALESCE(product_reviews.order_id, EXCLUDED.order_id),
         updated_at = CURRENT_TIMESTAMP
       RETURNING id, product_id, user_id, order_id, rating, comment, created_at, updated_at`,
      [productId, req.user.id, verifiedOrderId, numericRating, cleanedComment]
    );

    const r = saved.rows[0];
    return res.status(201).json({
      message: 'Ulasan berhasil disimpan.',
      review: {
        id: Number(r.id),
        productId: Number(r.product_id),
        userId: Number(r.user_id),
        verifiedPurchase: Boolean(r.order_id),
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      },
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Gagal menyimpan ulasan produk.',
      detail: err.message,
    });
  }
}

async function deleteProductReview(req, res) {
  try {
    const reviewId = Number(req.params.reviewId);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({ error: 'ID ulasan tidak valid.' });
    }

    const existing = await pool.query(
      'SELECT id, user_id FROM product_reviews WHERE id = $1',
      [reviewId]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Ulasan tidak ditemukan.' });
    }

    const isOwner = Number(existing.rows[0].user_id) === Number(req.user.id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Anda tidak memiliki izin menghapus ulasan ini.' });
    }

    await pool.query('DELETE FROM product_reviews WHERE id = $1', [reviewId]);
    return res.json({ message: 'Ulasan berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({
      error: 'Gagal menghapus ulasan.',
      detail: err.message,
    });
  }
}

module.exports = {
  getProductReviews,
  getMyReviews,
  upsertProductReview,
  deleteProductReview,
};
