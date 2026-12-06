const express = require('express');
const {
  createCheckout,
  confirmPayment,
  getOrderStatus,
  listOrders,
  cancelOrder,
} = require('../controllers/payment.controller');

const router = express.Router();

router.post('/checkout', createCheckout);
router.get('/orders', listOrders);
router.post('/orders/:orderCode/confirm', confirmPayment);
router.post('/orders/:orderCode/cancel', cancelOrder);
router.get('/status/:orderCode', getOrderStatus);

module.exports = router;
