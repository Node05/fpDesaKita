const { Server } = require('socket.io');
const pool = require('../config/db');
const { verifyToken } = require('../utils/jwt');

let ioInstance = null;
const onlineUsers = new Map(); // userId(string) -> Set<socketId>

function isUserOnline(userId) {
  const set = onlineUsers.get(String(userId));
  return Boolean(set && set.size > 0);
}

function normalizeOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '');
}

function getAllowedOrigins() {
  const defaults = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
  ];
  const fromEnv = [process.env.CORS_ORIGINS, process.env.FRONTEND_URL]
    .filter(Boolean)
    .join(',')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  return Array.from(new Set([...defaults, ...fromEnv]));
}

function isOriginAllowed(origin, allowedOrigins) {
  if (!origin) return true;
  const clean = normalizeOrigin(origin);
  if (allowedOrigins.includes(clean)) return true;
  // Izinkan domain deployment Vercel (production & preview) saat berjalan di Vercel
  if (process.env.VERCEL && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(clean)) {
    return true;
  }
  return false;
}

async function isConversationMember(conversationId, userId) {
  const res = await pool.query(
    'SELECT 1 FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 LIMIT 1',
    [conversationId, userId]
  );
  return res.rows.length > 0;
}

function initChatSocket(httpServer) {
  const allowedOrigins = getAllowedOrigins();

  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin, allowedOrigins)) {
          return callback(null, true);
        }
        return callback(new Error('Origin tidak diizinkan oleh CORS Socket.IO'));
      },
      credentials: true,
    },
  });

  // Autentikasi JWT pada handshake Socket.IO
  ioInstance.use(async (socket, next) => {
    try {
      const rawToken =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '');

      if (!rawToken) {
        return next(new Error('Autentikasi diperlukan.'));
      }

      const decoded = verifyToken(rawToken);
      const userRes = await pool.query(
        'SELECT id, name, role, is_active FROM users WHERE id = $1 LIMIT 1',
        [decoded.id]
      );

      if (userRes.rows.length === 0 || !userRes.rows[0].is_active) {
        return next(new Error('Pengguna tidak valid atau nonaktif.'));
      }

      socket.user = {
        id: String(userRes.rows[0].id),
        name: userRes.rows[0].name,
        role: userRes.rows[0].role,
      };
      return next();
    } catch {
      return next(new Error('Token tidak valid atau kedaluwarsa.'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userId = socket.user.id;
    socket.join(`user:${userId}`);

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    const wasOffline = onlineUsers.get(userId).size === 0;
    onlineUsers.get(userId).add(socket.id);

    if (wasOffline) {
      ioInstance.emit('chat:presence', { userId, isOnline: true });
    }

    // Join room percakapan hanya jika peserta sah
    socket.on('chat:join', async ({ conversationId } = {}, ack) => {
      try {
        const convId = Number(conversationId);
        if (!Number.isInteger(convId) || convId <= 0) {
          return ack?.({ ok: false, error: 'ID percakapan tidak valid.' });
        }
        const allowed = await isConversationMember(convId, userId);
        if (!allowed) {
          return ack?.({ ok: false, error: 'Akses percakapan ditolak.' });
        }
        socket.join(`conversation:${convId}`);
        return ack?.({ ok: true, conversationId: convId });
      } catch {
        return ack?.({ ok: false, error: 'Gagal bergabung ke percakapan.' });
      }
    });

    socket.on('chat:leave', ({ conversationId } = {}) => {
      const convId = Number(conversationId);
      if (Number.isInteger(convId) && convId > 0) {
        socket.leave(`conversation:${convId}`);
      }
    });

    // Indikator mengetik (verifikasi keanggotaan room)
    socket.on('chat:typing', async ({ conversationId, isTyping } = {}) => {
      const convId = Number(conversationId);
      if (!Number.isInteger(convId) || convId <= 0) return;
      if (!socket.rooms.has(`conversation:${convId}`)) {
        const allowed = await isConversationMember(convId, userId).catch(() => false);
        if (!allowed) return;
      }
      socket.to(`conversation:${convId}`).emit('chat:typing', {
        conversationId: convId,
        userId,
        userName: socket.user.name,
        isTyping: Boolean(isTyping),
      });
    });

    socket.on('disconnect', () => {
      const set = onlineUsers.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          onlineUsers.delete(userId);
          ioInstance.emit('chat:presence', { userId, isOnline: false });
        }
      }
    });
  });

  return ioInstance;
}

function getIO() {
  return ioInstance;
}

module.exports = {
  initChatSocket,
  getIO,
  isUserOnline,
  getAllowedOrigins,
  isOriginAllowed,
};
