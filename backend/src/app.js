const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');

const app = express();

// Middleware global
app.use(cors());
app.use(express.json());

// Route cek server
app.get('/', (req, res) => {
  res.json({ message: 'API DesaKita aktif dan berjalan!' });
});

// Mount semua API routes
app.use('/api', apiRoutes);

module.exports = app;
