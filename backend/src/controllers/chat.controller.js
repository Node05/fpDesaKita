const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('../config/db');
const { getIO, isUserOnline } = require('../socket/chat.socket');
const { isCloudinaryConfigured, uploadImageBuffer } = require('../utils/cloudinary');

const UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/uploads/chat'
  : path.resolve(__dirname, '../../uploads/chat');
try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
} catch {
  // Abaikan jika filesystem bersifat read-only
}

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_MESSAGE_LENGTH = 2000;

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
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }
  return null;
}

async function assertParticipant(conversationId, userId) {
  const res = await pool.query(
    `
    SELECT cp.conversation_id, cp.participant_role, c.umkm_id, c.buyer_id
    FROM conversation_participants cp
    JOIN conversations c ON c.id = cp.conversation_id
    WHERE cp.conversation_id = $1 AND cp.user_id = $2
    LIMIT 1
    `,
    [conversationId, userId]
  );
  return res.rows[0] || null;
}

async function getParticipantUserIds(conversationId) {
  const res = await pool.query(
    'SELECT user_id FROM conversation_participants WHERE conversation_id = $1',
    [conversationId]
  );
  return res.rows.map((r) => String(r.user_id));
}

async function fetchHydratedMessage(messageId) {
  const res = await pool.query(
    `
    SELECT
      m.id,
      m.conversation_id,
      m.sender_id,
      u.name AS sender_name,
      m.content,
      m.message_type,
      m.is_read,
      m.read_at,
      m.created_at,
      CASE WHEN p.id IS NOT NULL THEN json_build_object(
        'id', p.id,
        'name', p.name,
        'slug', p.slug,
        'price', p.price::float,
        'image', (
          SELECT pi.image_path FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.is_primary DESC, pi.id ASC
          LIMIT 1
        )
      ) ELSE NULL END AS product,
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', ma.id,
              'file_url', ma.file_url,
              'mime_type', ma.mime_type,
              'file_size', ma.file_size,
              'original_name', ma.original_name
            )
            ORDER BY ma.id ASC
          )
          FROM message_attachments ma
          WHERE ma.message_id = m.id
        ),
        '[]'::json
      ) AS attachments
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    LEFT JOIN products p ON p.id = m.product_id
    WHERE m.id = $1
    LIMIT 1
    `,
    [messageId]
  );
  return res.rows[0] || null;
}

// POST /api/chat/conversations
async function createOrGetConversation(req, res) {
  const client = await pool.connect();
  try {
    const currentUserId = Number(req.user.id);
    const { umkmId, productId } = req.body || {};

    let targetUmkmId = umkmId ? Number(umkmId) : null;
    let targetProductId = productId ? Number(productId) : null;

    if (targetProductId && !targetUmkmId) {
      const prodRes = await client.query(
        'SELECT id, umkm_id FROM products WHERE id = $1 LIMIT 1',
        [targetProductId]
      );
      if (prodRes.rows.length === 0) {
        return res.status(404).json({ error: 'Produk tidak ditemukan.' });
      }
      targetUmkmId = Number(prodRes.rows[0].umkm_id);
    }

    if (!targetUmkmId || !Number.isInteger(targetUmkmId)) {
      return res.status(400).json({ error: 'umkmId atau productId wajib disertakan.' });
    }

    const umkmRes = await client.query(
      'SELECT id, user_id, name, slug FROM umkm WHERE id = $1 LIMIT 1',
      [targetUmkmId]
    );

    if (umkmRes.rows.length === 0) {
      return res.status(404).json({ error: 'Toko UMKM tidak ditemukan.' });
    }

    const sellerUserId = Number(umkmRes.rows[0].user_id);
    if (sellerUserId === currentUserId) {
      return res.status(400).json({ error: 'Anda tidak dapat memulai chat dengan toko Anda sendiri.' });
    }

    // Validasi productId memang milik UMKM tersebut jika dikirim
    if (targetProductId) {
      const checkProd = await client.query(
        'SELECT id FROM products WHERE id = $1 AND umkm_id = $2 LIMIT 1',
        [targetProductId, targetUmkmId]
      );
      if (checkProd.rows.length === 0) {
        targetProductId = null;
      }
    }

    await client.query('BEGIN');

    const existing = await client.query(
      'SELECT id FROM conversations WHERE buyer_id = $1 AND umkm_id = $2 LIMIT 1',
      [currentUserId, targetUmkmId]
    );

    let conversationId;
    if (existing.rows.length > 0) {
      conversationId = Number(existing.rows[0].id);
      if (targetProductId) {
        await client.query(
          'UPDATE conversations SET product_id = $1, updated_at = NOW() WHERE id = $2',
          [targetProductId, conversationId]
        );
      }
    } else {
      const inserted = await client.query(
        `
        INSERT INTO conversations (umkm_id, buyer_id, product_id, last_message_at)
        VALUES ($1, $2, $3, NOW())
        RETURNING id
        `,
        [targetUmkmId, currentUserId, targetProductId]
      );
      conversationId = Number(inserted.rows[0].id);

      await client.query(
        `
        INSERT INTO conversation_participants (conversation_id, user_id, participant_role)
        VALUES ($1, $2, 'buyer'), ($1, $3, 'seller')
        ON CONFLICT (conversation_id, user_id) DO NOTHING
        `,
        [conversationId, currentUserId, sellerUserId]
      );
    }

    await client.query('COMMIT');

    const io = getIO();
    if (io) {
      io.to(`user:${sellerUserId}`).emit('chat:conversation_updated', { conversationId });
      io.to(`user:${currentUserId}`).emit('chat:conversation_updated', { conversationId });
    }

    return res.status(existing.rows.length > 0 ? 200 : 201).json({
      conversationId,
      umkmId: targetUmkmId,
      productId: targetProductId,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Gagal membuat percakapan.', detail: err.message });
  } finally {
    client.release();
  }
}

// GET /api/chat/conversations?q=...
async function listConversations(req, res) {
  try {
    const userId = Number(req.user.id);
    const search = String(req.query.q || '').trim().toLowerCase();

    const params = [userId];
    let searchFilter = '';
    if (search) {
      params.push(`%${search}%`);
      searchFilter = `
        AND (
          LOWER(um.name) LIKE $2
          OR LOWER(buyer.name) LIKE $2
          OR LOWER(seller.name) LIKE $2
          OR LOWER(COALESCE(last_msg.content, '')) LIKE $2
        )
      `;
    }

    const result = await pool.query(
      `
      SELECT
        c.id,
        c.umkm_id,
        c.buyer_id,
        c.product_id,
        c.last_message_at,
        cp.participant_role AS my_role,
        um.name AS umkm_name,
        um.slug AS umkm_slug,
        um.logo_path AS umkm_logo,
        um.village AS umkm_village,
        buyer.name AS buyer_name,
        seller.id AS seller_user_id,
        seller.name AS seller_name,
        last_msg.content AS last_message_content,
        last_msg.message_type AS last_message_type,
        last_msg.sender_id AS last_message_sender_id,
        last_msg.created_at AS last_message_created_at,
        (
          SELECT COUNT(*)::int
          FROM messages m2
          WHERE m2.conversation_id = c.id
            AND m2.sender_id <> $1
            AND m2.is_read = false
        ) AS unread_count,
        CASE WHEN p.id IS NOT NULL THEN json_build_object(
          'id', p.id,
          'name', p.name,
          'slug', p.slug,
          'price', p.price::float,
          'image', (
            SELECT pi.image_path FROM product_images pi
            WHERE pi.product_id = p.id
            ORDER BY pi.is_primary DESC, pi.id ASC
            LIMIT 1
          )
        ) ELSE NULL END AS product
      FROM conversation_participants cp
      JOIN conversations c ON c.id = cp.conversation_id
      JOIN umkm um ON um.id = c.umkm_id
      JOIN users buyer ON buyer.id = c.buyer_id
      JOIN users seller ON seller.id = um.user_id
      LEFT JOIN products p ON p.id = c.product_id
      LEFT JOIN LATERAL (
        SELECT content, message_type, sender_id, created_at
        FROM messages
        WHERE conversation_id = c.id
        ORDER BY created_at DESC, id DESC
        LIMIT 1
      ) last_msg ON true
      WHERE cp.user_id = $1
      ${searchFilter}
      ORDER BY COALESCE(last_msg.created_at, c.last_message_at) DESC, c.id DESC
      LIMIT 50
      `,
      params
    );

    const conversations = result.rows.map((r) => {
      const iAmBuyer = r.my_role === 'buyer';
      const counterpartUserId = iAmBuyer ? String(r.seller_user_id) : String(r.buyer_id);
      const counterpartName = iAmBuyer ? r.umkm_name : r.buyer_name;
      const counterpartSub = iAmBuyer
        ? r.umkm_village || 'Mitra UMKM DesaKita'
        : `Pembeli • ${r.umkm_name}`;

      return {
        id: Number(r.id),
        umkmId: Number(r.umkm_id),
        umkmName: r.umkm_name,
        umkmSlug: r.umkm_slug,
        myRole: r.my_role,
        counterpart: {
          userId: counterpartUserId,
          name: counterpartName,
          subtitle: counterpartSub,
          avatar: iAmBuyer ? r.umkm_logo : null,
          isOnline: isUserOnline(counterpartUserId),
        },
        product: r.product,
        lastMessage: r.last_message_created_at
          ? {
              content:
                r.last_message_type === 'image' && !r.last_message_content
                  ? '[Gambar]'
                  : r.last_message_content,
              type: r.last_message_type,
              senderId: String(r.last_message_sender_id),
              createdAt: r.last_message_created_at,
            }
          : null,
        unreadCount: r.unread_count,
        lastMessageAt: r.last_message_created_at || r.last_message_at,
      };
    });

    return res.json({ conversations });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memuat daftar percakapan.', detail: err.message });
  }
}

// GET /api/chat/conversations/:id/messages?beforeId=...&limit=30
async function listMessages(req, res) {
  try {
    const conversationId = Number(req.params.id);
    const userId = Number(req.user.id);
    const limit = Math.min(50, Math.max(10, Number(req.query.limit) || 30));
    const beforeId = req.query.beforeId ? Number(req.query.beforeId) : null;

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({ error: 'ID percakapan tidak valid.' });
    }

    const membership = await assertParticipant(conversationId, userId);
    if (!membership) {
      return res.status(403).json({ error: 'Anda tidak memiliki akses ke percakapan ini.' });
    }

    const params = [conversationId];
    let cursorClause = '';
    if (beforeId && Number.isInteger(beforeId) && beforeId > 0) {
      params.push(beforeId);
      cursorClause = `AND m.id < $${params.length}`;
    }
    params.push(limit + 1);

    const rowsRes = await pool.query(
      `
      SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        u.name AS sender_name,
        m.content,
        m.message_type,
        m.is_read,
        m.read_at,
        m.created_at,
        CASE WHEN p.id IS NOT NULL THEN json_build_object(
          'id', p.id,
          'name', p.name,
          'slug', p.slug,
          'price', p.price::float,
          'image', (
            SELECT pi.image_path FROM product_images pi
            WHERE pi.product_id = p.id
            ORDER BY pi.is_primary DESC, pi.id ASC
            LIMIT 1
          )
        ) ELSE NULL END AS product,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', ma.id,
                'file_url', ma.file_url,
                'mime_type', ma.mime_type,
                'file_size', ma.file_size,
                'original_name', ma.original_name
              )
              ORDER BY ma.id ASC
            )
            FROM message_attachments ma
            WHERE ma.message_id = m.id
          ),
          '[]'::json
        ) AS attachments
      FROM messages m
      JOIN users u ON u.id = m.sender_id
      LEFT JOIN products p ON p.id = m.product_id
      WHERE m.conversation_id = $1
      ${cursorClause}
      ORDER BY m.id DESC
      LIMIT $${params.length}
      `,
      params
    );

    const hasMore = rowsRes.rows.length > limit;
    const sliced = hasMore ? rowsRes.rows.slice(0, limit) : rowsRes.rows;
    const messages = sliced.reverse().map((m) => ({
      ...m,
      id: Number(m.id),
      conversation_id: Number(m.conversation_id),
      sender_id: String(m.sender_id),
    }));

    return res.json({
      messages,
      hasMore,
      nextBeforeId: messages.length > 0 ? messages[0].id : null,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memuat riwayat pesan.', detail: err.message });
  }
}

// POST /api/chat/conversations/:id/messages
async function sendMessage(req, res) {
  try {
    const conversationId = Number(req.params.id);
    const senderId = Number(req.user.id); // NEVER trust sender_id from frontend
    const rawContent = String(req.body?.content || '').trim();
    const productId = req.body?.productId ? Number(req.body.productId) : null;

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({ error: 'ID percakapan tidak valid.' });
    }

    if (!rawContent && !productId) {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    }

    if (rawContent.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.` });
    }

    const membership = await assertParticipant(conversationId, senderId);
    if (!membership) {
      return res.status(403).json({ error: 'Anda tidak berhak mengirim pesan ke percakapan ini.' });
    }

    let validProductId = null;
    if (productId && Number.isInteger(productId)) {
      const pCheck = await pool.query(
        'SELECT id FROM products WHERE id = $1 AND umkm_id = $2 LIMIT 1',
        [productId, membership.umkm_id]
      );
      if (pCheck.rows.length > 0) validProductId = productId;
    }

    const messageType = validProductId && !rawContent ? 'product' : 'text';

    // 1. Save to PostgreSQL BEFORE emitting via Socket.IO
    const insertRes = await pool.query(
      `
      INSERT INTO messages (conversation_id, sender_id, product_id, content, message_type)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
      `,
      [conversationId, senderId, validProductId, rawContent, messageType]
    );

    await pool.query(
      `
      UPDATE conversations
      SET last_message_at = NOW(),
          updated_at = NOW(),
          product_id = COALESCE($2, product_id)
      WHERE id = $1
      `,
      [conversationId, validProductId]
    );

    const hydrated = await fetchHydratedMessage(insertRes.rows[0].id);
    const payload = {
      ...hydrated,
      id: Number(hydrated.id),
      conversation_id: Number(hydrated.conversation_id),
      sender_id: String(hydrated.sender_id),
    };

    // 2. Broadcast via Socket.IO
    const io = getIO();
    if (io) {
      io.to(`conversation:${conversationId}`).emit('chat:message', payload);
      const participantIds = await getParticipantUserIds(conversationId);
      for (const uid of participantIds) {
        io.to(`user:${uid}`).emit('chat:conversation_updated', {
          conversationId,
          lastMessage: payload,
        });
      }
    }

    return res.status(201).json({ message: payload });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal mengirim pesan.', detail: err.message });
  }
}

// POST /api/chat/conversations/:id/attachments
async function uploadImageMessage(req, res) {
  try {
    const conversationId = Number(req.params.id);
    const senderId = Number(req.user.id);
    const caption = String(req.body?.content || '').trim().slice(0, MAX_MESSAGE_LENGTH);

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({ error: 'ID percakapan tidak valid.' });
    }

    const membership = await assertParticipant(conversationId, senderId);
    if (!membership) {
      return res.status(403).json({ error: 'Anda tidak berhak mengirim gambar ke percakapan ini.' });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'File gambar wajib diunggah.' });
    }

    // Validasi MIME header + magic-byte signature
    if (!ALLOWED_IMAGE_MIMES.has(req.file.mimetype)) {
      return res.status(400).json({ error: 'Format gambar harus JPG, PNG, atau WebP.' });
    }

    const detected = detectImageSignature(req.file.buffer);
    if (!detected || detected.mime !== req.file.mimetype) {
      return res.status(400).json({ error: 'Signature file gambar tidak valid.' });
    }

    let fileUrl;
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadImageBuffer(req.file.buffer, {
        folder: 'desakita/chat',
        mimeType: detected.mime,
      });
      fileUrl = uploaded.url;
    } else {
      const safeFileName = `chat_${conversationId}_${Date.now()}_${crypto
        .randomBytes(6)
        .toString('hex')}${detected.ext}`;
      const fullPath = path.join(UPLOAD_DIR, safeFileName);
      await fs.promises.writeFile(fullPath, req.file.buffer);
      fileUrl = `/uploads/chat/${safeFileName}`;
    }

    // Save to PostgreSQL BEFORE emitting
    const msgInsert = await pool.query(
      `
      INSERT INTO messages (conversation_id, sender_id, content, message_type)
      VALUES ($1, $2, $3, 'image')
      RETURNING id
      `,
      [conversationId, senderId, caption]
    );
    const messageId = msgInsert.rows[0].id;

    await pool.query(
      `
      INSERT INTO message_attachments (message_id, file_url, mime_type, file_size, original_name)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [
        messageId,
        fileUrl,
        detected.mime,
        req.file.size,
        String(req.file.originalname || safeFileName).slice(0, 200),
      ]
    );

    await pool.query(
      'UPDATE conversations SET last_message_at = NOW(), updated_at = NOW() WHERE id = $1',
      [conversationId]
    );

    const hydrated = await fetchHydratedMessage(messageId);
    const payload = {
      ...hydrated,
      id: Number(hydrated.id),
      conversation_id: Number(hydrated.conversation_id),
      sender_id: String(hydrated.sender_id),
    };

    const io = getIO();
    if (io) {
      io.to(`conversation:${conversationId}`).emit('chat:message', payload);
      const participantIds = await getParticipantUserIds(conversationId);
      for (const uid of participantIds) {
        io.to(`user:${uid}`).emit('chat:conversation_updated', {
          conversationId,
          lastMessage: payload,
        });
      }
    }

    return res.status(201).json({ message: payload });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal mengunggah gambar.', detail: err.message });
  }
}

// PATCH /api/chat/conversations/:id/read
async function markConversationRead(req, res) {
  try {
    const conversationId = Number(req.params.id);
    const userId = Number(req.user.id);

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({ error: 'ID percakapan tidak valid.' });
    }

    const membership = await assertParticipant(conversationId, userId);
    if (!membership) {
      return res.status(403).json({ error: 'Akses percakapan ditolak.' });
    }

    const updated = await pool.query(
      `
      UPDATE messages
      SET is_read = true, read_at = NOW()
      WHERE conversation_id = $1
        AND sender_id <> $2
        AND is_read = false
      RETURNING id
      `,
      [conversationId, userId]
    );

    await pool.query(
      'UPDATE conversation_participants SET last_read_at = NOW() WHERE conversation_id = $1 AND user_id = $2',
      [conversationId, userId]
    );

    const readIds = updated.rows.map((r) => Number(r.id));
    if (readIds.length > 0) {
      const io = getIO();
      if (io) {
        io.to(`conversation:${conversationId}`).emit('chat:read', {
          conversationId,
          readerId: String(userId),
          messageIds: readIds,
          readAt: new Date().toISOString(),
        });
        const participantIds = await getParticipantUserIds(conversationId);
        for (const uid of participantIds) {
          io.to(`user:${uid}`).emit('chat:conversation_updated', { conversationId });
        }
      }
    }

    return res.json({ updatedCount: readIds.length, messageIds: readIds });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal menandai pesan dibaca.', detail: err.message });
  }
}

// GET /api/chat/unread-count
async function getUnreadCount(req, res) {
  try {
    const userId = Number(req.user.id);
    const result = await pool.query(
      `
      SELECT COUNT(*)::int AS unread_count
      FROM messages m
      JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
      WHERE cp.user_id = $1
        AND m.sender_id <> $1
        AND m.is_read = false
      `,
      [userId]
    );
    return res.json({ unreadCount: result.rows[0]?.unread_count || 0 });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal mengambil jumlah pesan belum dibaca.', detail: err.message });
  }
}

module.exports = {
  createOrGetConversation,
  listConversations,
  listMessages,
  sendMessage,
  uploadImageMessage,
  markConversationRead,
  getUnreadCount,
};
