const pool = require('../config/db');

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MINUTES = 15;
const BURST_WINDOW_MS = 60 * 1000;
const BURST_MAX_REQUESTS = 25;

const burstBuckets = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  const raw = req.ip || req.socket?.remoteAddress || 'unknown';
  return String(raw).replace(/^::ffff:/, '').slice(0, 64);
}

function adminAuthBurstLimiter(req, res, next) {
  const ip = getClientIp(req);
  const now = Date.now();
  const timestamps = (burstBuckets.get(ip) || []).filter(
    (ts) => now - ts < BURST_WINDOW_MS
  );

  if (timestamps.length >= BURST_MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((BURST_WINDOW_MS - (now - oldest)) / 1000)
    );
    return res.status(429).json({
      error: 'Terlalu banyak permintaan dalam waktu singkat. Coba lagi beberapa saat.',
      locked: true,
      retryAfterSeconds,
    });
  }

  timestamps.push(now);
  burstBuckets.set(ip, timestamps);

  // Periodic cleanup to avoid unbounded memory growth
  if (burstBuckets.size > 500) {
    for (const [key, list] of burstBuckets.entries()) {
      const active = list.filter((ts) => now - ts < BURST_WINDOW_MS);
      if (active.length === 0) burstBuckets.delete(key);
      else burstBuckets.set(key, active);
    }
  }

  next();
}

async function checkBruteForceLock(ipAddress, email = null) {
  const normalizedEmail = email ? email.trim().toLowerCase() : null;

  // Count failed attempts in the last LOCKOUT_WINDOW_MINUTES since the last successful login
  const ipQuery = await pool.query(
    `WITH last_success AS (
       SELECT COALESCE(MAX(created_at), TO_TIMESTAMP(0)) AS ts
       FROM admin_login_attempts
       WHERE ip_address = $1 AND status = 'success'
     )
     SELECT
       COUNT(*)::int AS failed_count,
       MAX(a.created_at) AS latest_attempt_at
     FROM admin_login_attempts a, last_success ls
     WHERE a.ip_address = $1
       AND a.status IN ('failed_credentials', 'failed_challenge', 'failed_otp')
       AND a.created_at > NOW() - ($2 * INTERVAL '1 minute')
       AND a.created_at > ls.ts`,
    [ipAddress, LOCKOUT_WINDOW_MINUTES]
  );

  let failedCount = ipQuery.rows[0]?.failed_count || 0;
  let latestAttemptAt = ipQuery.rows[0]?.latest_attempt_at || null;

  if (normalizedEmail) {
    const emailQuery = await pool.query(
      `WITH last_success AS (
         SELECT COALESCE(MAX(created_at), TO_TIMESTAMP(0)) AS ts
         FROM admin_login_attempts
         WHERE lower(email) = $1 AND status = 'success'
       )
       SELECT
         COUNT(*)::int AS failed_count,
         MAX(a.created_at) AS latest_attempt_at
       FROM admin_login_attempts a, last_success ls
       WHERE lower(a.email) = $1
         AND a.status IN ('failed_credentials', 'failed_challenge', 'failed_otp')
         AND a.created_at > NOW() - ($2 * INTERVAL '1 minute')
         AND a.created_at > ls.ts`,
      [normalizedEmail, LOCKOUT_WINDOW_MINUTES]
    );

    const emailFailed = emailQuery.rows[0]?.failed_count || 0;
    if (emailFailed > failedCount) {
      failedCount = emailFailed;
      latestAttemptAt = emailQuery.rows[0]?.latest_attempt_at || latestAttemptAt;
    }
  }

  const locked = failedCount >= MAX_FAILED_ATTEMPTS;
  let retryAfterSeconds = 0;

  if (locked && latestAttemptAt) {
    const unlockTime =
      new Date(latestAttemptAt).getTime() + LOCKOUT_WINDOW_MINUTES * 60 * 1000;
    retryAfterSeconds = Math.max(1, Math.ceil((unlockTime - Date.now()) / 1000));
  }

  return {
    locked,
    failedCount,
    maxAttempts: MAX_FAILED_ATTEMPTS,
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - failedCount),
    retryAfterSeconds,
  };
}

async function recordAdminAttempt({ email, ipAddress, userAgent, status }) {
  try {
    await pool.query(
      `INSERT INTO admin_login_attempts (email, ip_address, user_agent, status)
       VALUES ($1, $2, $3, $4)`,
      [
        email ? email.trim().toLowerCase().slice(0, 255) : null,
        ipAddress || 'unknown',
        userAgent ? String(userAgent).slice(0, 500) : null,
        status,
      ]
    );
  } catch (err) {
    console.error('[adminBruteForce] Gagal mencatat attempt:', err.message);
  }
}

module.exports = {
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_WINDOW_MINUTES,
  getClientIp,
  adminAuthBurstLimiter,
  checkBruteForceLock,
  recordAdminAttempt,
};
