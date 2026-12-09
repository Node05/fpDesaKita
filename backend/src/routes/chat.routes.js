const express = require('express');
const multer = require('multer');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { createChatRateLimiter } = require('../middlewares/chatRateLimit.middleware');
const {
  createOrGetConversation,
  listConversations,
  listMessages,
  sendMessage,
  uploadImageMessage,
  markConversationRead,
  getUnreadCount,
} = require('../controllers/chat.controller');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 }, // maks 3MB
});

const messageLimiter = createChatRateLimiter({ windowMs: 60 * 1000, max: 30, label: 'pengiriman pesan' });
const uploadLimiter = createChatRateLimiter({ windowMs: 60 * 1000, max: 10, label: 'unggah gambar' });
const convLimiter = createChatRateLimiter({ windowMs: 60 * 1000, max: 20, label: 'pembuatan percakapan' });

router.use(authenticateToken);

router.get('/unread-count', getUnreadCount);
router.get('/conversations', listConversations);
router.post('/conversations', convLimiter, createOrGetConversation);
router.get('/conversations/:id/messages', listMessages);
router.post('/conversations/:id/messages', messageLimiter, sendMessage);
router.post(
  '/conversations/:id/attachments',
  uploadLimiter,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          error:
            err.code === 'LIMIT_FILE_SIZE'
              ? 'Ukuran gambar maksimal 3MB.'
              : err.message || 'Gagal memproses file gambar.',
        });
      }
      return next();
    });
  },
  uploadImageMessage
);
router.patch('/conversations/:id/read', markConversationRead);

module.exports = router;
