const pool = require('../config/db');

async function getCategories(req, res) {
  try {
    const result = await pool.query(
      'SELECT id, name, slug, description FROM categories ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kategori', detail: err.message });
  }
}

module.exports = {
  getCategories,
};
