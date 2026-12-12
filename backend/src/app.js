const path = require('path');
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { getAllowedOrigins, isOriginAllowed } = require('./socket/chat.socket');

const app = express();
const allowedOrigins = getAllowedOrigins();

// CORS terbatas ke origin aplikasi yang diizinkan
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin, allowedOrigins)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh kebijakan CORS.'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

const CHAT_UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/uploads/chat'
  : path.resolve(__dirname, '../uploads/chat');

// Static serving untuk lampiran gambar chat dengan header aman
app.use(
  '/uploads/chat',
  (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline');
    next();
  },
  express.static(CHAT_UPLOAD_DIR)
);

// Route cek server
app.get('/', (req, res) => {
  res.json({ message: 'API DesaKita aktif dan berjalan!' });
});

// Mount semua API routes
app.use('/api', apiRoutes);

module.exports = app;
