const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');
const { ROLES, ALL_ROLES } = require('../config/roles');
const {
  createCheckout,
  confirmPayment,
  verifyPaymentByAdmin,
  getOrderStatus,
  listOrders,
  cancelOrder,
} = require('../controllers/payment.controller');

const router = express.Router();

// Semua endpoint pembayaran wajib JWT valid
router.use(authenticateToken);

router.post('/checkout', authorizeRoles(...ALL_ROLES), createCheckout);
router.get('/orders', authorizeRoles(...ALL_ROLES), listOrders);
router.post('/orders/:orderCode/confirm', authorizeRoles(...ALL_ROLES), confirmPayment);
router.post('/orders/:orderCode/cancel', authorizeRoles(...ALL_ROLES), cancelOrder);
router.get('/status/:orderCode', authorizeRoles(...ALL_ROLES), getOrderStatus);

// Khusus Admin: verifikasi pembayaran QRIS menjadi Lunas (paid)
router.post('/orders/:orderCode/verify', authorizeRoles(ROLES.ADMIN), verifyPaymentByAdmin);

module.exports = router;
