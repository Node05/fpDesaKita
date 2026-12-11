import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import chatIcon from '../../assets/chat.png';
import expandChatIcon from '../../assets/icons/expand-chat.png';
import ChatSidebar from './ChatSidebar';
import ChatWindow from './ChatWindow';
import {
  getAuthToken,
  getChatConversations,
  getChatMessages,
  getChatUnreadCount,
  getStoredUser,
  markChatRead,
  sendChatMessage,
  uploadChatImage,
} from '../../services/api';
import { connectChatSocket } from '../../services/chatSocket';

const HIDDEN_PREFIXES = [
  '/chat',
  '/login',
  '/register',
  '/admin',
  '/dashboard_admin',
  '/bayar',
];

function mergeUniqueMessages(prev, incomingList, prepend = false) {
  const map = new Map();
  const ordered = prepend ? [...incomingList, ...prev] : [...prev, ...incomingList];
  for (const m of ordered) {
    map.set(Number(m.id), m);
  }
  return Array.from(map.values()).sort((a, b) => Number(a.id) - Number(b.id));
}

export default function FloatingChatButton() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const token = getAuthToken();
  const currentUser = getStoredUser();
  const isHiddenRoute =
    pathname === '/' ||
    HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const shouldShow = Boolean(token) && !isHiddenRoute;

  // Keep panel mounted once opened so open/close transitions stay 60fps smooth
  const [hasMountedPanel, setHasMountedPanel] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Chat state inside floating popup
  const [conversations, setConversations] = useState([]);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextBeforeId, setNextBeforeId] = useState(null);
  const [typingUser, setTypingUser] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const socketRef = useRef(null);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  // Close popup when navigating to /chat or hidden routes
  useEffect(() => {
    if (!shouldShow && isOpen) {
      setIsOpen(false);
    }
  }, [shouldShow, isOpen]);

  // Poll unread count
  useEffect(() => {
    if (!shouldShow) return undefined;

    let active = true;
    const loadUnread = () => {
      getChatUnreadCount()
        .then((res) => {
          if (active && typeof res?.unreadCount === 'number') {
            setUnreadCount(res.unreadCount);
          }
        })
        .catch(() => {});
    };

    loadUnread();
    const interval = setInterval(loadUnread, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [shouldShow, pathname]);

  const fetchConversations = useCallback(async (q = '') => {
    try {
      const res = await getChatConversations(q);
      const list = res.conversations || [];
      setConversations(list);
      const totalUnread = list.reduce((sum, c) => sum + (Number(c.unreadCount) || 0), 0);
      setUnreadCount(totalUnread);
    } catch {
      // silent
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  // Load conversations slightly after open animation begins to prevent frame drop
  useEffect(() => {
    if (!isOpen) return undefined;
    setLoadingConvs((prev) => (conversations.length === 0 ? true : prev));
    const timer = setTimeout(() => {
      fetchConversations(searchQuery);
    }, searchQuery ? 250 : 120);
    return () => clearTimeout(timer);
  }, [isOpen, searchQuery, fetchConversations]);

  // Load messages for selected conversation
  const loadMessages = useCallback(async (convId, beforeId = null) => {
    if (!convId) return;
    if (beforeId) setLoadingOlder(true);
    else setLoadingMessages(true);

    try {
      const res = await getChatMessages(convId, { limit: 30, beforeId });
      const fetched = res.messages || [];
      setMessages((prev) =>
        beforeId ? mergeUniqueMessages(prev, fetched, true) : fetched
      );
      setHasMore(Boolean(res.pagination?.hasMore));
      setNextBeforeId(res.pagination?.nextBeforeId || null);
    } catch {
      // silent
    } finally {
      setLoadingMessages(false);
      setLoadingOlder(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !activeId) {
      setTypingUser('');
      return undefined;
    }

    loadMessages(activeId);
    markChatRead(activeId)
      .then(() => {
        setConversations((prev) => {
          const updated = prev.map((c) =>
            Number(c.id) === Number(activeId) ? { ...c, unreadCount: 0 } : c
          );
          setUnreadCount(
            updated.reduce((sum, c) => sum + (Number(c.unreadCount) || 0), 0)
          );
          return updated;
        });
      })
      .catch(() => {});

    socketRef.current?.emit('chat:join', { conversationId: activeId });
    socketRef.current?.emit('chat:read', { conversationId: activeId });

    return () => {
      socketRef.current?.emit('chat:leave', { conversationId: activeId });
    };
  }, [isOpen, activeId, loadMessages]);

  // Connect Socket.IO while popup is open
  useEffect(() => {
    if (!isOpen || !shouldShow) return undefined;

    const socket = connectChatSocket();
    if (!socket) return undefined;
    socketRef.current = socket;

    const onMessageNew = ({ conversationId, message }) => {
      if (Number(conversationId) === Number(activeIdRef.current)) {
        setMessages((prev) => mergeUniqueMessages(prev, [message], false));
        if (Number(message.senderId) !== Number(currentUser?.id)) {
          markChatRead(conversationId).catch(() => {});
          socket.emit('chat:read', { conversationId });
        }
      }
      fetchConversations('');
    };

    const onNotification = () => {
      fetchConversations('');
    };

    const onTyping = ({ conversationId, userId, userName, isTyping }) => {
      if (
        Number(conversationId) === Number(activeIdRef.current) &&
        Number(userId) !== Number(currentUser?.id)
      ) {
        setTypingUser(isTyping ? userName || 'Pengguna' : '');
      }
    };

    const onMessagesRead = ({ conversationId }) => {
      if (Number(conversationId) === Number(activeIdRef.current)) {
        setMessages((prev) =>
          prev.map((m) =>
            Number(m.senderId) === Number(currentUser?.id)
              ? { ...m, isRead: true }
              : m
          )
        );
      }
    };

    socket.on('chat:message:new', onMessageNew);
    socket.on('chat:notification', onNotification);
    socket.on('chat:typing', onTyping);
    socket.on('chat:messages:read', onMessagesRead);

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
      fetchConversations('');
    }, 4000);

    return () => {
      clearInterval(fallbackPoll);
      socket.off('chat:message:new', onMessageNew);
      socket.off('chat:notification', onNotification);
      socket.off('chat:typing', onTyping);
      socket.off('chat:messages:read', onMessagesRead);
    };
  }, [isOpen, shouldShow, currentUser?.id, fetchConversations]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const activeConversation = useMemo(
    () => conversations.find((c) => Number(c.id) === Number(activeId)) || null,
    [conversations, activeId]
  );

  const handleToggle = () => {
    if (!hasMountedPanel) {
      setHasMountedPanel(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsOpen(true));
      });
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const handleExpandFull = () => {
    setIsOpen(false);
    navigate(activeId ? `/chat/${activeId}` : '/chat');
  };

  const handleSendText = async (content) => {
    if (!activeId) return;
    setSending(true);
    setSendError('');
    try {
      const res = await sendChatMessage(activeId, { content });
      if (res?.message) {
        setMessages((prev) => mergeUniqueMessages(prev, [res.message], false));
      }
      fetchConversations(searchQuery);
    } catch (err) {
      setSendError(err.message || 'Gagal mengirim pesan.');
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async (file, caption = '') => {
    if (!activeId) return;
    setSending(true);
    setSendError('');
    try {
      const res = await uploadChatImage(activeId, file, caption);
      if (res?.message) {
        setMessages((prev) => mergeUniqueMessages(prev, [res.message], false));
      }
      fetchConversations(searchQuery);
    } catch (err) {
      setSendError(err.message || 'Gagal mengunggah gambar.');
    } finally {
      setSending(false);
    }
  };

  const handleTypingChange = (isTyping) => {
    if (!activeId || !socketRef.current) return;
    socketRef.current.emit('chat:typing', {
      conversationId: activeId,
      isTyping,
    });
  };

  if (!shouldShow) return null;

  return (
    <>
      {/* Smooth Floating Chat Popover */}
      {hasMountedPanel && (
        <div
          role="dialog"
          aria-label="Chat DesaKita"
          aria-hidden={!isOpen}
          className={`chat-popover-panel fixed bottom-24 right-4 sm:right-6 z-50 flex h-[min(78vh,580px)] w-[min(94vw,740px)] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl ${
            isOpen ? 'chat-popover-open' : 'chat-popover-closed'
          }`}
        >
          {/* Clean DesaKita Chat Header */}
          <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100 px-4 py-2.5 select-none">
            <div className="flex items-center gap-2.5">
              <img
                src={chatIcon}
                alt=""
                className="h-5 w-5 object-contain"
              />
              <span className="text-[13px] font-bold text-primary-500">
                Chat DesaKita
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExpandFull}
                title="Buka layar penuh"
                aria-label="Buka layar penuh"
                className="group inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-neutral-200/70"
              >
                <img
                  src={expandChatIcon}
                  alt="Layar penuh"
                  className="h-3.5 w-3.5 object-contain opacity-70 transition-opacity group-hover:opacity-100"
                />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Tutup chat"
                aria-label="Tutup jendela chat"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-500"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Body (Sidebar + Window) */}
          <div className="flex flex-1 min-h-0 overflow-hidden bg-white">
            <div
              className={`${
                activeId ? 'hidden sm:block' : 'block'
              } w-full sm:w-[250px] shrink-0 h-full`}
            >
              <ChatSidebar
                conversations={conversations}
                activeId={activeId}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelect={(id) => setActiveId(id)}
                loading={loadingConvs}
              />
            </div>

            <div
              className={`${
                activeId ? 'block' : 'hidden sm:block'
              } flex-1 min-w-0 h-full`}
            >
              <ChatWindow
                conversation={activeConversation}
                currentUserId={currentUser?.id}
                messages={messages}
                loadingMessages={loadingMessages}
                loadingOlder={loadingOlder}
                hasMore={hasMore}
                onLoadOlder={() => {
                  if (activeId && nextBeforeId) loadMessages(activeId, nextBeforeId);
                }}
                typingUser={typingUser}
                onSendText={handleSendText}
                onSendImage={handleSendImage}
                onTypingChange={handleTypingChange}
                onMarkRead={() => {
                  if (activeId) markChatRead(activeId).catch(() => {});
                }}
                sending={sending}
                sendError={sendError}
                showInfoPanel={false}
                onToggleInfoPanel={handleExpandFull}
                onBackMobile={() => setActiveId(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isOpen ? 'Tutup Chat DesaKita' : 'Buka Chat DesaKita'}
        title={isOpen ? 'Tutup Chat' : 'Chat dengan Penjual & Pembeli'}
        className={`fixed bottom-6 right-6 z-50 inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border bg-white shadow-lg transition-transform duration-200 ease-out hover:scale-105 active:scale-95 ${
          isOpen
            ? 'border-primary-300 ring-4 ring-primary-100/60'
            : 'border-neutral-200 hover:border-primary-300'
        }`}
      >
        <img
          src={chatIcon}
          alt="Chat"
          className="h-8 w-8 object-contain"
        />
        {unreadCount > 0 && !isOpen && (
          <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white ring-2 ring-white tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
    </>
  );
}
