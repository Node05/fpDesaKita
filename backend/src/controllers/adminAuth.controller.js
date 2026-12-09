const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const {
  JWT_SECRET,
  signAdminToken,
  signChallengeToken,
  verifyToken,
} = require('../utils/jwt');
const {
  getClientIp,
  checkBruteForceLock,
  recordAdminAttempt,
} = require('../middlewares/adminBruteForce.middleware');

const OTP_EXPIRY_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 3;
const RESEND_COOLDOWN_SECONDS = 60;

// Dummy bcrypt hash for timing-safe comparison when email does not exist
const DUMMY_PASSWORD_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

// Track used challenge nonces to prevent replay attacks (cleaned periodically)
const usedChallengeNonces = new Map();

function markNonceUsed(nonce) {
  const now = Date.now();
  usedChallengeNonces.set(nonce, now + 6 * 60 * 1000);
  if (usedChallengeNonces.size > 1000) {
    for (const [k, exp] of usedChallengeNonces.entries()) {
      if (exp < now) usedChallengeNonces.delete(k);
    }
  }
}

function hashOtp(otp, challengeId) {
  return crypto
    .createHash('sha256')
    .update(`${otp}:${challengeId}:${JWT_SECRET}`)
    .digest('hex');
}

function maskEmail(email) {
  const [local = '', domain = ''] = String(email).split('@');
  if (!domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(3, local.length - visible.length))}@${domain}`;
}

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateSvgCaptcha() {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += CAPTCHA_CHARS[crypto.randomInt(0, CAPTCHA_CHARS.length)];
  }

  const palette = ['#00245D', '#003C9C', '#1D4ED8', '#1E3A8A'];
  const charsSvg = code
    .split('')
    .map((ch, idx) => {
      const x = 18 + idx * 25 + crypto.randomInt(-2, 3);
      const y = 30 + crypto.randomInt(-4, 5);
      const rotate = crypto.randomInt(-18, 19);
      const fontSize = crypto.randomInt(22, 26);
      const color = palette[crypto.randomInt(0, palette.length)];
      return `<text x="${x}" y="${y}" fill="${color}" font-family="monospace, sans-serif" font-size="${fontSize}" font-weight="700" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  // Subtle curved noise lines & dots to deter basic OCR
  const linesSvg = Array.from({ length: 4 }, () => {
    const x1 = crypto.randomInt(0, 30);
    const y1 = crypto.randomInt(6, 38);
    const cx = crypto.randomInt(60, 120);
    const cy = crypto.randomInt(4, 40);
    const x2 = crypto.randomInt(145, 176);
    const y2 = crypto.randomInt(6, 38);
    return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="#94A3B8" stroke-width="1.2" stroke-opacity="0.55" fill="none" />`;
  }).join('');

  const dotsSvg = Array.from({ length: 18 }, () => {
    const cx = crypto.randomInt(6, 170);
    const cy = crypto.randomInt(4, 40);
    const r = (crypto.randomInt(8, 16) / 10).toFixed(1);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#64748B" fill-opacity="0.35" />`;
  }).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="176" height="44" viewBox="0 0 176 44"><rect width="176" height="44" rx="6" fill="#F8FAFC"/>${linesSvg}${dotsSvg}${charsSvg}</svg>`;
  const captchaImage = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

  const nonce = crypto.randomBytes(12).toString('hex');
  const challengeToken = signChallengeToken({
    purpose: 'admin_login_challenge',
    expectedAnswer: code,
    nonce,
  });

  return {
    captchaImage,
    challengeToken,
    expiresInSeconds: 300,
  };
}

async function issueOtpForAdmin(userRecord, ipAddress) {
  // Invalidate any previous unused OTPs for this admin
  await pool.query(
    `UPDATE admin_login_otps
     SET used_at = CURRENT_TIMESTAMP
     WHERE user_id = $1 AND used_at IS NULL`,
    [userRecord.id]
  );

  const otp = String(crypto.randomInt(100000, 1000000));
  const challengeId = crypto.randomBytes(24).toString('hex');
  const otpHash = hashOtp(otp, challengeId);

  await pool.query(
    `INSERT INTO admin_login_otps (user_id, challenge_id, otp_hash, max_attempts, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP + ($6 * INTERVAL '1 minute'))`,
    [
      userRecord.id,
      challengeId,
      otpHash,
      OTP_MAX_ATTEMPTS,
      ipAddress,
      OTP_EXPIRY_MINUTES,
    ]
  );

  // Log OTP to server console for local/demo testing (in production, hook SMTP/WhatsApp gateway here)
  console.log(
    `[ADMIN 2FA] Kode verifikasi untuk ${userRecord.email}: ${otp} (berlaku ${OTP_EXPIRY_MINUTES} menit)`
  );

  return {
    challengeId,
    otp,
    maskedEmail: maskEmail(userRecord.email),
    expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
    resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
  };
}

async function getAdminChallenge(req, res) {
  try {
    const ipAddress = getClientIp(req);
    const lockStatus = await checkBruteForceLock(ipAddress, null);
    const challenge = generateSvgCaptcha();

    return res.json({
      ...challenge,
      lockout: lockStatus,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: 'Gagal membuat kode CAPTCHA.', detail: err.message });
  }
}

async function adminLoginStep1(req, res) {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.headers['user-agent'] || '';
    const { email, password, challengeToken, challengeAnswer } = req.body || {};

    if (!email || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Check anti-brute-force lock before processing
    const lockBefore = await checkBruteForceLock(ipAddress, normalizedEmail);
    if (lockBefore.locked) {
      await recordAdminAttempt({
        email: normalizedEmail,
        ipAddress,
        userAgent,
        status: 'locked',
      });
      return res.status(429).json({
        error: `Terlalu banyak percobaan gagal. Akun dikunci sementara selama ${Math.ceil(
          lockBefore.retryAfterSeconds / 60
        )} menit.`,
        locked: true,
        retryAfterSeconds: lockBefore.retryAfterSeconds,
        remainingAttempts: 0,
      });
    }

    // 2. Verify security challenge token & answer
    if (!challengeToken || challengeAnswer === undefined || challengeAnswer === '') {
      return res.status(400).json({
        error: 'Jawaban verifikasi keamanan wajib diisi.',
        remainingAttempts: lockBefore.remainingAttempts,
      });
    }

    let decodedChallenge;
    try {
      decodedChallenge = verifyToken(challengeToken);
    } catch {
      return res.status(400).json({
        error: 'Kode verifikasi keamanan sudah kedaluwarsa. Silakan muat ulang soal.',
        challengeExpired: true,
        remainingAttempts: lockBefore.remainingAttempts,
      });
    }

    if (
      decodedChallenge?.purpose !== 'admin_login_challenge' ||
      !decodedChallenge?.nonce ||
      usedChallengeNonces.has(decodedChallenge.nonce)
    ) {
      return res.status(400).json({
        error: 'Tantangan verifikasi sudah digunakan. Silakan muat ulang soal.',
        challengeExpired: true,
        remainingAttempts: lockBefore.remainingAttempts,
      });
    }

    const submittedCode = String(challengeAnswer).trim().toUpperCase();
    const expectedCode = String(decodedChallenge.expectedAnswer || '').toUpperCase();
    const codeBufA = Buffer.from(submittedCode);
    const codeBufB = Buffer.from(expectedCode);
    const captchaMatches =
      codeBufA.length === codeBufB.length &&
      codeBufA.length > 0 &&
      crypto.timingSafeEqual(codeBufA, codeBufB);

    if (!captchaMatches) {
      markNonceUsed(decodedChallenge.nonce);
      await recordAdminAttempt({
        email: normalizedEmail,
        ipAddress,
        userAgent,
        status: 'failed_challenge',
      });
      const lockAfter = await checkBruteForceLock(ipAddress, normalizedEmail);
      return res.status(lockAfter.locked ? 429 : 400).json({
        error: lockAfter.locked
          ? 'Terlalu banyak percobaan gagal. Akses login admin dikunci sementara.'
          : 'Kode CAPTCHA tidak sesuai. Silakan coba lagi.',
        locked: lockAfter.locked,
        retryAfterSeconds: lockAfter.retryAfterSeconds,
        remainingAttempts: lockAfter.remainingAttempts,
        challengeExpired: true,
      });
    }

    // Consume challenge nonce so it cannot be replayed
    markNonceUsed(decodedChallenge.nonce);

    // 3. Lookup admin user & verify password (timing-safe)
    const result = await pool.query(
      `SELECT id, name, email, password_hash, role, is_active
       FROM users
       WHERE lower(email) = $1`,
      [normalizedEmail]
    );

    const userRecord = result.rows[0] || null;
    const hashToCompare = userRecord ? userRecord.password_hash : DUMMY_PASSWORD_HASH;
    const passwordMatches = await bcrypt.compare(password, hashToCompare);

    const isAuthorizedAdmin =
      Boolean(userRecord) &&
      userRecord.role === 'admin' &&
      userRecord.is_active === true &&
      passwordMatches;

    if (!isAuthorizedAdmin) {
      await recordAdminAttempt({
        email: normalizedEmail,
        ipAddress,
        userAgent,
        status: 'failed_credentials',
      });
      const lockAfter = await checkBruteForceLock(ipAddress, normalizedEmail);
      return res.status(lockAfter.locked ? 429 : 401).json({
        error: lockAfter.locked
          ? 'Terlalu banyak percobaan gagal. Akses login admin dikunci selama 15 menit.'
          : 'Email atau kata sandi administrator tidak valid.',
        locked: lockAfter.locked,
        retryAfterSeconds: lockAfter.retryAfterSeconds,
        remainingAttempts: lockAfter.remainingAttempts,
        challengeExpired: true,
      });
    }

    // 4. Generate 6-digit OTP for Step 2 verification
    const otpData = await issueOtpForAdmin(userRecord, ipAddress);
    await recordAdminAttempt({
      email: normalizedEmail,
      ipAddress,
      userAgent,
      status: 'otp_sent',
    });

    return res.json({
      message: 'Kredensial valid. Masukkan kode verifikasi 6 digit untuk melanjutkan.',
      requiresVerification: true,
      challengeId: otpData.challengeId,
      maskedEmail: otpData.maskedEmail,
      expiresInSeconds: otpData.expiresInSeconds,
      resendCooldownSeconds: otpData.resendCooldownSeconds,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otpData.otp } : {}),
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: 'Gagal memproses login admin.', detail: err.message });
  }
}

async function adminVerifyOtp(req, res) {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.headers['user-agent'] || '';
    const { challengeId, otp } = req.body || {};

    if (!challengeId || !otp || !/^\d{6}$/.test(String(otp).trim())) {
      return res.status(400).json({
        error: 'Kode verifikasi harus terdiri dari 6 digit angka.',
      });
    }

    const lockBefore = await checkBruteForceLock(ipAddress, null);
    if (lockBefore.locked) {
      return res.status(429).json({
        error: 'Akses login admin sedang dikunci sementara karena terlalu banyak percobaan gagal.',
        locked: true,
        retryAfterSeconds: lockBefore.retryAfterSeconds,
      });
    }

    const otpQuery = await pool.query(
      `SELECT o.id, o.user_id, o.challenge_id, o.otp_hash, o.attempts, o.max_attempts,
              o.expires_at, o.used_at,
              u.name, u.email, u.role, u.is_active
       FROM admin_login_otps o
       JOIN users u ON u.id = o.user_id
       WHERE o.challenge_id = $1`,
      [String(challengeId).trim()]
    );

    if (otpQuery.rows.length === 0) {
      return res.status(400).json({
        error: 'Sesi verifikasi tidak ditemukan. Silakan login ulang.',
        otpExpired: true,
      });
    }

    const record = otpQuery.rows[0];

    if (record.used_at || new Date(record.expires_at).getTime() <= Date.now()) {
      return res.status(400).json({
        error: 'Kode verifikasi sudah kedaluwarsa atau telah digunakan. Silakan kirim ulang kode.',
        otpExpired: true,
      });
    }

    if (record.attempts >= record.max_attempts) {
      return res.status(400).json({
        error: 'Batas percobaan kode verifikasi tercapai. Silakan login ulang.',
        otpExpired: true,
      });
    }

    if (record.role !== 'admin' || !record.is_active) {
      return res.status(403).json({
        error: 'Akun administrator tidak aktif atau tidak memiliki izin.',
      });
    }

    const submittedHash = hashOtp(String(otp).trim(), record.challenge_id);
    const expectedBuf = Buffer.from(record.otp_hash, 'hex');
    const submittedBuf = Buffer.from(submittedHash, 'hex');
    const isMatch =
      expectedBuf.length === submittedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, submittedBuf);

    if (!isMatch) {
      const nextAttempts = record.attempts + 1;
      const exhausted = nextAttempts >= record.max_attempts;

      await pool.query(
        `UPDATE admin_login_otps
         SET attempts = $1,
             used_at = CASE WHEN $2 THEN CURRENT_TIMESTAMP ELSE used_at END
         WHERE id = $3`,
        [nextAttempts, exhausted, record.id]
      );

      await recordAdminAttempt({
        email: record.email,
        ipAddress,
        userAgent,
        status: 'failed_otp',
      });

      const lockAfter = await checkBruteForceLock(ipAddress, record.email);
      return res.status(lockAfter.locked ? 429 : 401).json({
        error: lockAfter.locked
          ? 'Terlalu banyak percobaan gagal. Akses login admin dikunci selama 15 menit.'
          : exhausted
          ? 'Kode verifikasi salah 3 kali. Sesi hangus, silakan login ulang.'
          : 'Kode verifikasi salah. Periksa kembali 6 digit kode Anda.',
        otpRemainingAttempts: Math.max(0, record.max_attempts - nextAttempts),
        otpExpired: exhausted,
        locked: lockAfter.locked,
        retryAfterSeconds: lockAfter.retryAfterSeconds,
      });
    }

    // Valid OTP — consume it and issue verified admin JWT
    await pool.query(
      `UPDATE admin_login_otps
       SET used_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [record.id]
    );

    await recordAdminAttempt({
      email: record.email,
      ipAddress,
      userAgent,
      status: 'success',
    });

    const user = {
      id: Number(record.user_id),
      name: record.name,
      email: record.email,
      role: record.role,
      is_active: record.is_active,
    };

    const token = signAdminToken(user);

    return res.json({
      message: 'Verifikasi berhasil. Selamat datang di Portal Admin DesaKita.',
      user,
      token,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: 'Gagal memverifikasi kode OTP.', detail: err.message });
  }
}

async function adminResendOtp(req, res) {
  try {
    const ipAddress = getClientIp(req);
    const { challengeId } = req.body || {};

    if (!challengeId) {
      return res.status(400).json({ error: 'Sesi verifikasi tidak valid.' });
    }

    const lockStatus = await checkBruteForceLock(ipAddress, null);
    if (lockStatus.locked) {
      return res.status(429).json({
        error: 'Akses login admin sedang dikunci sementara.',
        locked: true,
        retryAfterSeconds: lockStatus.retryAfterSeconds,
      });
    }

    const prevQuery = await pool.query(
      `SELECT o.id, o.user_id, o.created_at,
              u.name, u.email, u.role, u.is_active
       FROM admin_login_otps o
       JOIN users u ON u.id = o.user_id
       WHERE o.challenge_id = $1`,
      [String(challengeId).trim()]
    );

    if (prevQuery.rows.length === 0) {
      return res.status(400).json({
        error: 'Sesi verifikasi tidak ditemukan. Silakan login ulang.',
        otpExpired: true,
      });
    }

    const prev = prevQuery.rows[0];
    if (prev.role !== 'admin' || !prev.is_active) {
      return res.status(403).json({ error: 'Akun administrator tidak valid.' });
    }

    const elapsedSeconds = Math.floor(
      (Date.now() - new Date(prev.created_at).getTime()) / 1000
    );
    if (elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
      const waitSeconds = RESEND_COOLDOWN_SECONDS - elapsedSeconds;
      return res.status(429).json({
        error: `Tunggu ${waitSeconds} detik sebelum meminta kode baru.`,
        retryAfterSeconds: waitSeconds,
      });
    }

    const otpData = await issueOtpForAdmin(
      { id: prev.user_id, email: prev.email },
      ipAddress
    );

    return res.json({
      message: 'Kode verifikasi baru telah dikirim.',
      challengeId: otpData.challengeId,
      maskedEmail: otpData.maskedEmail,
      expiresInSeconds: otpData.expiresInSeconds,
      resendCooldownSeconds: otpData.resendCooldownSeconds,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otpData.otp } : {}),
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: 'Gagal mengirim ulang kode verifikasi.', detail: err.message });
  }
}

module.exports = {
  getAdminChallenge,
  adminLoginStep1,
  adminVerifyOtp,
  adminResendOtp,
};
