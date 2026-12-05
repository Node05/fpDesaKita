const express = require('express');
const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const umkmRoutes = require('./umkm.routes');
const productRoutes = require('./product.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/umkm', umkmRoutes);
router.use('/products', productRoutes);

module.exports = router;
