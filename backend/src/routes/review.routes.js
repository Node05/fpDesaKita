const express = require('express');
const { authenticateToken } = require('../middlewares/auth.middleware');
const {
  getProductReviews,
  getMyReviews,
  upsertProductReview,
  deleteProductReview,
} = require('../controllers/review.controller');

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.get('/my', authenticateToken, getMyReviews);
router.post('/product/:productId', authenticateToken, upsertProductReview);
router.delete('/:reviewId', authenticateToken, deleteProductReview);

module.exports = router;
