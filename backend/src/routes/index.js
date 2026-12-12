const express = require('express');
const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const umkmRoutes = require('./umkm.routes');
const productRoutes = require('./product.routes');
const paymentRoutes = require('./payment.routes');
const adminRoutes = require('./admin.routes');
const chatRoutes = require('./chat.routes');
const reviewRoutes = require('./review.routes');
const uploadRoutes = require('./upload.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/umkm', umkmRoutes);
router.use('/products', productRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);
router.use('/chat', chatRoutes);
router.use('/reviews', reviewRoutes);
router.use('/uploads', uploadRoutes);

module.exports = router;
