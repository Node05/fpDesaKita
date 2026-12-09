const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'desakita_dev_secret_key';

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function signAdminToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      scope: 'admin_portal',
      mfa: true,
    },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
}

function signChallengeToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '5m' });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = {
  JWT_SECRET,
  signToken,
  signAdminToken,
  signChallengeToken,
  verifyToken,
};
