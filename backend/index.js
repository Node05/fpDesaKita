const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Route cek server
app.get('/', (req, res) => {
  res.json({ message: 'API DesaKita aktif dan berjalan!' });
});

// GET semua kategori
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, slug, description FROM categories ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kategori', detail: err.message });
  }
});

// GET semua UMKM yang sudah aktif (menggantikan /api/stores)
app.get('/api/umkm', async (req, res) => {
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
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});