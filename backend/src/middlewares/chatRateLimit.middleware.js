function createChatRateLimiter({ windowMs = 60 * 1000, max = 30, label = 'aksi chat' } = {}) {
  const buckets = new Map();

  return (req, res, next) => {
    const key = `${req.user?.id || req.ip}:${label}`;
    const now = Date.now();
    const record = buckets.get(key);

    if (!record || now > record.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      const retrySec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      return res.status(429).json({
        error: `Terlalu banyak ${label}. Coba lagi dalam ${retrySec} detik.`,
      });
    }

    record.count += 1;
    return next();
  };
}

module.exports = { createChatRateLimiter };
