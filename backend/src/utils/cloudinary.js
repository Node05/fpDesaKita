const crypto = require('crypto');

function getCloudinaryConfig() {
  const url = String(process.env.CLOUDINARY_URL || '').trim();
  if (url && url.startsWith('cloudinary://')) {
    try {
      const parsed = new URL(url);
      const cloudName = parsed.hostname;
      const apiKey = decodeURIComponent(parsed.username || '');
      const apiSecret = decodeURIComponent(parsed.password || '');
      if (cloudName && apiKey && apiSecret) {
        return { cloudName, apiKey, apiSecret };
      }
    } catch {
      // Fallback ke env terpisah
    }
  }

  const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = String(process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = String(process.env.CLOUDINARY_API_SECRET || '').trim();

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }
  return null;
}

function isCloudinaryConfigured() {
  return Boolean(getCloudinaryConfig());
}

function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mime: 'image/png', ext: '.png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }
  // GIF: GIF87a / GIF89a
  const gifHeader = buffer.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return { mime: 'image/gif', ext: '.gif' };
  }

  return null;
}

async function uploadImageBuffer(buffer, { folder = 'desakita/general', mimeType = 'image/jpeg' } = {}) {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    throw new Error(
      'Cloudinary belum dikonfigurasi. Tambahkan CLOUDINARY_URL atau CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET di backend/.env.'
    );
  }

  const safeFolder = String(folder || 'desakita/general')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .slice(0, 80);
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary SHA-1 signature (parameter terurut alfabet)
  const paramsToSign = `folder=${safeFolder}&timestamp=${timestamp}${cfg.apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const form = new FormData();
  const blob = new Blob([buffer], { type: mimeType });
  form.append('file', blob, `upload-${timestamp}`);
  form.append('folder', safeFolder);
  form.append('timestamp', String(timestamp));
  form.append('api_key', cfg.apiKey);
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: form,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.secure_url) {
    const detail = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Upload Cloudinary gagal: ${detail}`);
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
    format: data.format,
  };
}

module.exports = {
  isCloudinaryConfigured,
  detectImageSignature,
  uploadImageBuffer,
};
