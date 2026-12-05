const pool = require('../config/db');

async function getActiveUmkm(req, res) {
  try {
    const result = await pool.query(`
      SELECT id, name, slug, description, address, village, district, logo_path
      FROM umkm
      WHERE status = 'active'
      ORDER BY id ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data UMKM', detail: err.message });
  }
}

module.exports = {
  getActiveUmkm,
};
