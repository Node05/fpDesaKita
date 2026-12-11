import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import chatIcon from '../../assets/chat.png';
import ChatSidebar from '../../components/chat/ChatSidebar';
import ChatWindow from '../../components/chat/ChatWindow';
import ChatProductPanel from '../../components/chat/ChatProductPanel';
import {
  getChatConversations,
  getChatMessages,
  getStoredUser,
  markChatRead,
  sendChatMessage,
  uploadChatImage,
} from '../../services/api';
import { connectChatSocket } from '../../services/chatSocket';

function mergeUniqueMessages(prev, incomingList, prepend = false) {
  const map = new Map();
  const ordered = prepend ? [...incomingList, ...prev] : [...prev, ...incomingList];
  for (const m of ordered) {
    map.set(Number(m.id), m);
  }
  return Array.from(map.values()).sort((a, b) => Number(a.id) - Number(b.id));
}

export default function Chat() {
  const { conversationId: paramConvId } = useParams();
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const [conversations, setConversations] = useState([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeId, setActiveId] = useState(() =>
    paramConvId ? Number(paramConvId) : null
  );
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextBeforeId, setNextBeforeId] = useState(null);

  const [typingUser, setTypingUser] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [showInfoPanel, setShowInfoPanel] = useState(true);

  const socketRef = useRef(null);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  // Sinkronkan activeId dari URL
  useEffect(() => {
    setActiveId(paramConvId ? Number(paramConvId) : null);
  }, [paramConvId]);

  const fetchConversations = useCallback(async (q = '') => {
    try {
      const res = await getChatConversations(q);
      setConversations(Array.isArray(res?.conversations) ? res.conversations : []);
    } catch {
      // Abaikan sementara jika gagal refresh daftar
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  // Debounced search percakapan
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchConversations(searchQuery);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, fetchConversations]);

  // Load riwayat pesan ketika percakapan aktif berubah
  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      setHasMore(false);
      setNextBeforeId(null);
      return;
    }

    let active = true;
    setLoadingMessages(true);
    setSendError('');
    setTypingUser('');

    getChatMessages(activeId, { limit: 30 })
      .then((res) => {
        if (!active) return;
        setMessages(Array.isArray(res?.messages) ? res.messages : []);
        setHasMore(Boolean(res?.hasMore));
        setNextBeforeId(res?.nextBeforeId || null);
        // Tandai dibaca saat membuka percakapan
        markChatRead(activeId)
          .then(() => {
            setConversations((prev) =>
              prev.map((c) =>
                Number(c.id) === Number(activeId) ? { ...c, unreadCount: 0 } : c
              )
            );
          })
          .catch(() => {});
      })
      .catch((err) => {
        if (!active) return;
        setSendError(err.message || 'Gagal memuat riwayat pesan.');
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });

    return () => {
      active = false;
    };
  }, [activeId]);

  // Koneksi Socket.IO real-time
  useEffect(() => {
    const socket = connectChatSocket();
    if (!socket) return undefined;
    socketRef.current = socket;

    const handleConnect = () => {
      if (activeIdRef.current) {
        socket.emit('chat:join', { conversationId: activeIdRef.current });
      }
      fetchConversations(searchQuery);
    };

    const handleMessage = (msg) => {
      if (Number(msg.conversation_id) === Number(activeIdRef.current)) {
        setMessages((prev) => mergeUniqueMessages(prev, [msg]));
        setTypingUser('');
        if (String(msg.sender_id) !== String(currentUser?.id)) {
          markChatRead(msg.conversation_id).catch(() => {});
        }
      }
    };

    const handleConversationUpdated = () => {
      fetchConversations(searchQuery);
    };

    const handleRead = ({ conversationId, messageIds, readAt }) => {
      if (Number(conversationId) !== Number(activeIdRef.current)) return;
      const idSet = new Set((messageIds || []).map(Number));
      setMessages((prev) =>
        prev.map((m) =>
          idSet.has(Number(m.id)) ? { ...m, is_read: true, read_at: readAt } : m
        )
      );
    };

    const handleTyping = ({ conversationId, userId, userName, isTyping }) => {
      if (Number(conversationId) !== Number(activeIdRef.current)) return;
      if (String(userId) === String(currentUser?.id)) return;
      setTypingUser(isTyping ? userName || 'Pengguna' : '');
    };

    const handlePresence = ({ userId, isOnline }) => {
      setConversations((prev) =>
        prev.map((c) =>
          String(c.counterpart.userId) === String(userId)
            ? { ...c, counterpart: { ...c.counterpart, isOnline } }
            : c
        )
      );
    };

    socket.on('connect', handleConnect);
    socket.on('chat:message', handleMessage);
    socket.on('chat:conversation_updated', handleConversationUpdated);
    socket.on('chat:read', handleRead);
    socket.on('chat:typing', handleTyping);
    socket.on('chat:presence', handlePresence);

    if (socket.connected && activeIdRef.current) {
      socket.emit('chat:join', { conversationId: activeIdRef.current });
    }

    // Fallback polling setiap 4 detik jika Socket.IO tidak tersambung (mis. Vercel Serverless)
    const fallbackPoll = setInterval(() => {
      if (socket.connected) return;
      if (activeIdRef.current) {
        getChatMessages(activeIdRef.current, { limit: 30 })
          .then((res) => {
            if (res?.messages?.length) {
              setMessages((prev) => mergeUniqueMessages(prev, res.messages, false));
            }
          })
          .catch(() => {});
      }
      fetchConversations(searchQuery);
    }, 4000);

    return () => {
      clearInterval(fallbackPoll);
      socket.off('connect', handleConnect);
      socket.off('chat:message', handleMessage);
      socket.off('chat:conversation_updated', handleConversationUpdated);
      socket.off('chat:read', handleRead);
      socket.off('chat:typing', handleTyping);
      socket.off('chat:presence', handlePresence);
    };
  }, [currentUser?.id, fetchConversations, searchQuery]);

  // Join / Leave room ketika activeId berganti
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !activeId) return undefined;
    socket.emit('chat:join', { conversationId: activeId });
    return () => {
      socket.emit('chat:leave', { conversationId: activeId });
    };
  }, [activeId]);

  const activeConversation = useMemo(
    () => conversations.find((c) => Number(c.id) === Number(activeId)) || null,
    [conversations, activeId]
  );

  const handleSelectConversation = (convId) => {
    setActiveId(convId);
    navigate(`/chat/${convId}`, { replace: true });
  };

  const handleBackMobile = () => {
    setActiveId(null);
    navigate('/chat', { replace: true });
  };

  const handleLoadOlder = async () => {
    if (!activeId || !nextBeforeId || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const res = await getChatMessages(activeId, {
        beforeId: nextBeforeId,
        limit: 30,
      });
      const older = Array.isArray(res?.messages) ? res.messages : [];
      setMessages((prev) => mergeUniqueMessages(prev, older, true));
      setHasMore(Boolean(res?.hasMore));
      setNextBeforeId(res?.nextBeforeId || null);
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleSendText = async (content, productId = null) => {
    if (!activeId) return false;
    setSending(true);
    setSendError('');
    try {
      const res = await sendChatMessage(activeId, { content, productId });
      if (res?.message) {
        setMessages((prev) => mergeUniqueMessages(prev, [res.message]));
      }
      fetchConversations(searchQuery);
      return true;
    } catch (err) {
      setSendError(err.message || 'Gagal mengirim pesan.');
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async (file, caption = '') => {
    if (!activeId) return false;
    setSending(true);
    setSendError('');
    try {
      const res = await uploadChatImage(activeId, file, caption);
      if (res?.message) {
        setMessages((prev) => mergeUniqueMessages(prev, [res.message]));
      }
      fetchConversations(searchQuery);
      return true;
    } catch (err) {
      setSendError(err.message || 'Gagal mengunggah gambar.');
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleTypingChange = (isTyping) => {
    if (socketRef.current && activeId) {
      socketRef.current.emit('chat:typing', {
        conversationId: activeId,
        isTyping,
      });
    }
  };

  const handleMarkReadManual = async () => {
    if (!activeId) return;
    await markChatRead(activeId).catch(() => {});
    fetchConversations(searchQuery);
  };

  const handleBackPage = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/beranda');
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-white font-primary text-neutral-500 overflow-hidden">
      {/* Header Bar Full-Screen Chat */}
      <header className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100 px-4 sm:px-6 py-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src={chatIcon}
            alt=""
            className="h-5 w-5 object-contain"
          />
          <span className="text-[14px] font-bold text-primary-500">
            Chat DesaKita
          </span>
        </div>

        <button
          type="button"
          onClick={handleBackPage}
          title="Keluar dari layar penuh"
          aria-label="Keluar dari layar penuh"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-primary-500"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="4 14 10 14 10 20" />
            <polyline points="20 10 14 10 14 4" />
            <line x1="14" y1="10" x2="21" y2="3" />
            <line x1="3" y1="21" x2="10" y2="14" />
          </svg>
        </button>
      </header>

      {/* Isi Chat Full-Viewport 3 Kolom */}
      <div className="flex flex-1 min-h-0 w-full overflow-hidden">
        {/* Kolom Kiri: Sidebar Percakapan (sembunyi di mobile saat sedang buka room) */}
        <div
          className={`${
            activeId ? 'hidden md:flex' : 'flex'
          } h-full w-full md:w-80 lg:w-88 shrink-0`}
        >
          <ChatSidebar
            conversations={conversations}
            activeId={activeId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelect={handleSelectConversation}
            loading={loadingConvs}
          />
        </div>

        {/* Kolom Tengah: Area Chat (sembunyi di mobile saat belum pilih room) */}
        <div
          className={`${
            activeId ? 'flex' : 'hidden md:flex'
          } h-full flex-1 min-w-0`}
        >
          <ChatWindow
            conversation={activeConversation}
            currentUserId={currentUser?.id}
            messages={messages}
            loadingMessages={loadingMessages}
            loadingOlder={loadingOlder}
            hasMore={hasMore}
            onLoadOlder={handleLoadOlder}
            typingUser={typingUser}
            onSendText={(txt) => handleSendText(txt)}
            onSendImage={handleSendImage}
            onTypingChange={handleTypingChange}
            onMarkRead={handleMarkReadManual}
            sending={sending}
            sendError={sendError}
            showInfoPanel={showInfoPanel}
            onToggleInfoPanel={() => setShowInfoPanel((v) => !v)}
            onBackMobile={handleBackMobile}
          />
        </div>

        {/* Kolom Kanan: Panel Konteks Produk & Info (Desktop) */}
        {activeConversation && showInfoPanel && (
          <div className="hidden lg:flex h-full w-80 shrink-0">
            <ChatProductPanel
              conversation={activeConversation}
              sending={sending}
              onSendProductCard={(prodId) =>
                handleSendText('Halo, saya ingin bertanya tentang produk ini.', prodId)
              }
              onClose={() => setShowInfoPanel(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
