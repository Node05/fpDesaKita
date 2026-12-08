const express = require('express');
const { register, login, me, changePassword } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticateToken, me);
router.put('/password', authenticateToken, changePassword);

module.exports = router;
