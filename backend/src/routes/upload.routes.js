const express = require('express');
const multer = require('multer');
const { authenticateToken } = require('../middlewares/auth.middleware');
const {
  detectImageSignature,
  isCloudinaryConfigured,
  uploadImageBuffer,
} = require('../utils/cloudinary');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const ALLOWED_FOLDERS = new Set(['products', 'stores', 'chat', 'profiles']);

router.post('/image', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file?.buffer) {
      return res.status(400).json({ error: 'File gambar wajib dipilih.' });
    }

    const sig = detectImageSignature(req.file.buffer);
    if (!sig) {
      return res.status(400).json({
        error: 'Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.',
      });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        error: 'Cloudinary belum dikonfigurasi di backend/.env.',
      });
    }

    const rawFolder = String(req.body?.folder || 'products').toLowerCase().trim();
    const subFolder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'products';

    const uploaded = await uploadImageBuffer(req.file.buffer, {
      folder: `desakita/${subFolder}`,
      mimeType: sig.mime,
    });

    return res.status(201).json({
      message: 'Gambar berhasil diunggah ke Cloudinary.',
      url: uploaded.url,
      publicId: uploaded.publicId,
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Gagal mengunggah gambar.',
    });
  }
});

module.exports = router;
