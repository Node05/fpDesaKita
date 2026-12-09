const { verifyToken } = require('../utils/jwt');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token autentikasi tidak ditemukan.' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ error: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Akses ditolak. Fitur ini hanya untuk role: ${roles.join(', ')}.`,
      });
    }
    if (roles.length === 1 && roles[0] === 'admin' && req.user.mfa !== true) {
      return res.status(403).json({
        error: 'Sesi admin memerlukan verifikasi 2 langkah melalui Portal Login Admin.',
        adminMfaRequired: true,
      });
    }
    next();
  };
}

module.exports = {
  authenticateToken,
  authorizeRoles,
};
