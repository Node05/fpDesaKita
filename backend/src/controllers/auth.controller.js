const crypto = require('crypto');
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

    if (!result.rows[0].is_active) {
      return res.status(403).json({ error: 'Akun Anda telah dinonaktifkan.' });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil profil pengguna', detail: err.message });
  }
}

async function updateProfile(req, res) {
  try {
    const { name, email } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
    }

    const trimmedName = name.trim().slice(0, 120);
    const normalizedEmail = email ? email.trim().toLowerCase() : null;

    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Format email tidak valid.' });
    }

    const currentRes = await pool.query(
      'SELECT id, name, email, role, is_active FROM users WHERE id = $1',
      [req.user.id]
    );

    if (currentRes.rows.length === 0 || !currentRes.rows[0].is_active) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan atau tidak aktif.' });
    }

    const nextEmail = normalizedEmail || currentRes.rows[0].email;

    if (nextEmail.toLowerCase() !== currentRes.rows[0].email.toLowerCase()) {
      const dup = await pool.query(
        'SELECT id FROM users WHERE lower(email) = $1 AND id <> $2',
        [nextEmail.toLowerCase(), req.user.id]
      );
      if (dup.rows.length > 0) {
        return res.status(409).json({ error: 'Email tersebut sudah digunakan akun lain.' });
      }
    }

    const updated = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, email, role, is_active, created_at`,
      [trimmedName, nextEmail, req.user.id]
    );

    const user = updated.rows[0];
    const token = user.role === 'admin' ? undefined : signToken(user);

    res.json({
      message: 'Profil berhasil diperbarui.',
      user,
      ...(token ? { token } : {}),
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memperbarui profil', detail: err.message });
  }
}

async function deleteAccount(req, res) {
  try {
    const { password, reason = '' } = req.body || {};

    if (!password) {
      return res.status(400).json({ error: 'Masukkan kata sandi saat ini untuk konfirmasi penghapusan akun.' });
    }

    const result = await pool.query(
      'SELECT id, email, role, password_hash, is_active FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }

    const userRecord = result.rows[0];
    if (!userRecord.is_active) {
      return res.status(400).json({ error: 'Akun sudah dalam status nonaktif.' });
    }

    if (userRecord.role === 'admin') {
      return res.status(403).json({ error: 'Akun administrator tidak dapat dihapus sendiri demi keamanan sistem.' });
    }

    const isValid = await bcrypt.compare(password, userRecord.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Kata sandi yang Anda masukkan salah.' });
    }

    // Soft-delete standar industri: is_active = false + deleted_at + delete_reason
    // Data transaksi historis & integritas laporan SIE tetap terjaga
    await pool.query(
      `UPDATE users
       SET is_active = false,
           deleted_at = CURRENT_TIMESTAMP,
           delete_reason = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [String(reason || '').trim().slice(0, 200) || null, req.user.id]
    );

    res.json({
      message: 'Akun Anda berhasil dinonaktifkan dan dihapus dari akses aktif.',
      is_active: false,
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal menghapus akun', detail: err.message });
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

async function googleAuth(req, res) {
  try {
    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ error: 'Token Google tidak valid.' });
    }

    const expectedClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!expectedClientId) {
      return res.status(503).json({
        error: 'Login Google belum dikonfigurasi di server (GOOGLE_CLIENT_ID belum diisi).',
      });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const payload = await verifyRes.json().catch(() => null);

    if (!verifyRes.ok || !payload || !payload.email) {
      return res.status(401).json({ error: 'Verifikasi token Google gagal atau sudah kedaluwarsa.' });
    }

    if (payload.aud !== expectedClientId) {
      return res.status(401).json({ error: 'Client ID Google tidak cocok.' });
    }

    const isEmailVerified =
      payload.email_verified === true || payload.email_verified === 'true';
    if (!isEmailVerified) {
      return res.status(403).json({ error: 'Email akun Google Anda belum terverifikasi.' });
    }

    const normalizedEmail = String(payload.email).trim().toLowerCase();
    const displayName =
      String(payload.name || '').trim() ||
      normalizedEmail.split('@')[0];

    let existing = await pool.query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [normalizedEmail]
    );

    let user;
    if (existing.rows.length > 0) {
      user = existing.rows[0];
      if (user.role === 'admin') {
        return res.status(403).json({
          error: 'Akun admin wajib masuk melalui Portal Login Admin khusus.',
          adminPortalRequired: true,
        });
      }
      if (!user.is_active) {
        return res.status(403).json({
          error: 'Akun ini telah dinonaktifkan atau dihapus.',
        });
      }
    } else {
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, 10);
      const inserted = await pool.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'pembeli')
         RETURNING id, name, email, role, is_active, created_at`,
        [displayName.slice(0, 120), normalizedEmail, passwordHash]
      );
      user = inserted.rows[0];
    }

    const token = signToken(user);
    return res.json({
      message: 'Berhasil masuk dengan akun Google.',
      token,
      user,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memproses login Google.', detail: err.message });
  }
}

module.exports = {
  register,
  login,
  googleAuth,
  me,
  updateProfile,
  changePassword,
  deleteAccount,
};
