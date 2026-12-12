const express = require('express');
const {
  register,
  login,
  googleAuth,
  me,
  updateProfile,
  changePassword,
  deleteAccount,
} = require('../controllers/auth.controller');
const {
  getAdminChallenge,
  adminLoginStep1,
  adminVerifyOtp,
  adminResendOtp,
} = require('../controllers/adminAuth.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { adminAuthBurstLimiter } = require('../middlewares/adminBruteForce.middleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/me', authenticateToken, me);
router.put('/profile', authenticateToken, updateProfile);
router.put('/password', authenticateToken, changePassword);
router.delete('/account', authenticateToken, deleteAccount);

// Dedicated Admin Portal Auth (2FA + Anti-Brute-Force)
router.get('/admin/challenge', adminAuthBurstLimiter, getAdminChallenge);
router.post('/admin/login', adminAuthBurstLimiter, adminLoginStep1);
router.post('/admin/verify-otp', adminAuthBurstLimiter, adminVerifyOtp);
router.post('/admin/resend-otp', adminAuthBurstLimiter, adminResendOtp);

module.exports = router;
