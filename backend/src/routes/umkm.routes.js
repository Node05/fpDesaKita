const express = require('express');
const {
  getActiveUmkm,
  getUmkmBySlug,
  getMyUmkm,
  createMyUmkm,
} = require('../controllers/umkm.controller');
const {
  getSellerDashboard,
  updateMyUmkm,
  updateSellerOrderStatus,
  requestEscrowWithdraw,
  getMyProducts,
  createMyProduct,
  updateMyProduct,
  deleteMyProduct,
} = require('../controllers/umkmSeller.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', getActiveUmkm);

// Endpoint khusus pemilik toko UMKM (wajib autentikasi)
router.get('/mine', authenticateToken, getMyUmkm);
router.put('/mine', authenticateToken, updateMyUmkm);
router.get('/mine/dashboard', authenticateToken, getSellerDashboard);
router.patch('/mine/orders/:orderId/status', authenticateToken, updateSellerOrderStatus);
router.post('/mine/withdraw', authenticateToken, requestEscrowWithdraw);
router.get('/mine/products', authenticateToken, getMyProducts);
router.post('/mine/products', authenticateToken, createMyProduct);
router.put('/mine/products/:productId', authenticateToken, updateMyProduct);
router.delete('/mine/products/:productId', authenticateToken, deleteMyProduct);

router.post('/', authenticateToken, createMyUmkm);
router.get('/:slug', getUmkmBySlug);

module.exports = router;
