const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const pool = require('./src/config/db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'desakita_dev_secret_key';

// Middleware
app.use(cors());
app.use(express.json());

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token autentikasi tidak ditemukan.' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
}

// Route cek server
app.get('/', (req, res) => {
  res.json({ message: 'API DesaKita aktif dan berjalan!' });
});

// POST Register akun baru (default sebagai pembeli)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password minimal 6 karakter.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await pool.query(
      'SELECT id FROM users WHERE lower(email) = $1',
      [normalizedEmail]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email sudah terdaftar. Silakan login.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const inserted = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'pembeli', true)
       RETURNING id, name, email, role, is_active, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    const user = inserted.rows[0];
    const token = signToken(user);

    res.status(201).json({
      message: 'Pendaftaran berhasil!',
      user,
      token,
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mendaftarkan akun', detail: err.message });
  }
});

// POST Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const result = await pool.query(
      `SELECT id, name, email, password_hash, role, is_active
       FROM users
       WHERE lower(email) = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }

    const userRecord = result.rows[0];

    if (!userRecord.is_active) {
      return res.status(403).json({ error: 'Akun Anda sedang dinonaktifkan.' });
    }

    const isValid = await bcrypt.compare(password, userRecord.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      is_active: userRecord.is_active,
    };

    const token = signToken(user);

    res.json({
      message: 'Login berhasil!',
      user,
      token,
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal melakukan login', detail: err.message });
  }
});

// GET Profil user yang sedang login
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil profil pengguna', detail: err.message });
  }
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

// GET semua produk yang sudah disetujui dari UMKM aktif
app.get('/api/products', async (req, res) => {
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
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});