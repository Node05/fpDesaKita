const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { signToken } = require('../utils/jwt');

async function register(req, res) {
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
}

async function login(req, res) {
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

    if (userRecord.role === 'admin') {
      return res.status(403).json({
        error: 'Akun administrator hanya dapat masuk melalui Portal Login Admin.',
        adminPortalRequired: true,
      });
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
}

async function me(req, res) {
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
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Kata sandi saat ini dan kata sandi baru wajib diisi.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.' });
    }

    const result = await pool.query(
      'SELECT id, password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }

    const isValid = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!isValid) {
      return res.status(400).json({ error: 'Kata sandi saat ini tidak sesuai.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [newHash, req.user.id]
    );

    res.json({ message: 'Kata sandi berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memperbarui kata sandi', detail: err.message });
  }
}

module.exports = {
  register,
  login,
  me,
  changePassword,
};
