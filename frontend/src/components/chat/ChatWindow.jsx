import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import welcomeChatImg from '../../assets/icons/welcome-chat.png';

const fallbackImg =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=300&q=80';

function getInitials(name) {
  return (name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

function formatClock(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function formatDateDivider(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay = (a, b) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear();

  if (sameDay(d, now)) return 'Hari ini';
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  if (sameDay(d, yesterday)) return 'Kemarin';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function dateKey(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function ChatWindow({
  conversation,
  currentUserId,
  messages,
  loadingMessages,
  loadingOlder,
  hasMore,
  onLoadOlder,
  typingUser,
  onSendText,
  onSendImage,
  onTypingChange,
  onMarkRead,
  sending,
  sendError,
  showInfoPanel,
  onToggleInfoPanel,
  onBackMobile,
}) {
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [localError, setLocalError] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState('');

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const prevMsgCountRef = useRef(0);

  // Auto-scroll when receiving/sending a new message at bottom
  useEffect(() => {
    const prev = prevMsgCountRef.current;
    if (messages.length > prev) {
      bottomRef.current?.scrollIntoView({ behavior: prev === 0 ? 'auto' : 'smooth' });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length, conversation?.id]);

  // Reset draft when switching conversation
  useEffect(() => {
    prevMsgCountRef.current = 0;
    setText('');
    setSelectedFile(null);
    setFilePreviewUrl('');
    setLocalError('');
    setShowMenu(false);
  }, [conversation?.id]);

  // Cleanup preview object URL
  useEffect(() => {
    if (!selectedFile) {
      setFilePreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(selectedFile);
    setFilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [text]);

  if (!conversation) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center bg-white px-6 text-center">
        <img
          src={welcomeChatImg}
          alt="Selamat datang di DesaKita Chat"
          className="w-44 sm:w-52 h-auto object-contain select-none"
        />
        <h2 className="mt-4 text-body-1 font-bold text-primary-500">
          Selamat datang di DesaKita Chat
        </h2>
        <p className="mt-1 max-w-xs text-body-3 text-neutral-400">
          Mulai mengobrol dengan penjual DesaKita sekarang.
        </p>
      </div>
    );
  }

  const cp = conversation.counterpart;

  const triggerTyping = () => {
    onTypingChange?.(true);
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onTypingChange?.(false);
    }, 1800);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLocalError('');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setLocalError('Format gambar harus JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setLocalError('Ukuran gambar maksimal 3MB.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (sending) return;
    setLocalError('');

    if (selectedFile) {
      const ok = await onSendImage(selectedFile, text.trim());
      if (ok) {
        setSelectedFile(null);
        setText('');
        onTypingChange?.(false);
      }
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) return;
    const ok = await onSendText(trimmed);
    if (ok) {
      setText('');
      onTypingChange?.(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex h-full flex-1 flex-col bg-[#F8FAFC] min-w-0">
      {/* B. CHAT HEADER */}
      <header className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {/* Tombol Kembali (Mobile) */}
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Kembali ke daftar chat"
            className="md:hidden inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-primary-500 hover:bg-neutral-100"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>

          {/* Avatar */}
          <div className="relative shrink-0">
            {cp.avatar ? (
              <img
                src={cp.avatar}
                alt={cp.name}
                className="h-9 w-9 rounded-full border border-neutral-200 object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-500 text-[12px] font-bold text-white">
                {getInitials(cp.name)}
              </div>
            )}
            {cp.isOnline && (
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            )}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-body-2 font-bold text-primary-500">
              {cp.name}
            </h2>
            <p className="truncate text-[12px] text-neutral-400">
              {typingUser
                ? `${typingUser} sedang mengetik...`
                : cp.isOnline
                ? 'Online'
                : cp.subtitle}
            </p>
          </div>
        </div>

        {/* Tombol Info & Menu Tindakan */}
        <div className="relative flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleInfoPanel}
            title="Informasi percakapan"
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
              showInfoPanel
                ? 'border-primary-400 bg-primary-100/25 text-primary-500'
                : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100'
            }`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M12 11v5M12 8h.01" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            title="Tindakan lainnya"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="5" cy="12" r="1.8" />
              <circle cx="12" cy="12" r="1.8" />
              <circle cx="19" cy="12" r="1.8" />
            </svg>
          </button>

          {showMenu && (
            <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-neutral-200 bg-white py-1.5 shadow-lg text-body-3">
              {conversation.umkmSlug && (
                <Link
                  to={`/toko/${conversation.umkmSlug}`}
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-2 font-medium text-neutral-500 hover:bg-neutral-100 hover:text-primary-500"
                >
                  Kunjungi Toko
                </Link>
              )}
              {conversation.product?.slug && (
                <Link
                  to={`/produk/${conversation.product.slug}`}
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-2 font-medium text-neutral-500 hover:bg-neutral-100 hover:text-primary-500"
                >
                  Lihat Produk Terkait
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  onMarkRead?.();
                }}
                className="block w-full cursor-pointer px-4 py-2 text-left font-medium text-neutral-500 hover:bg-neutral-100 hover:text-primary-500"
              >
                Tandai Sudah Dibaca
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Strip Konteks Produk Ringkas (khusus saat panel kanan tertutup / mobile) */}
      {conversation.product && !showInfoPanel && (
        <div className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-white/90 px-4 py-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={conversation.product.image || fallbackImg}
              alt={conversation.product.name}
              className="h-10 w-10 shrink-0 rounded-lg border border-neutral-200 object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-primary-500">
                {conversation.product.name}
              </p>
              <p className="text-[12px] font-semibold text-primary-400 tabular-nums">
                Rp {Number(conversation.product.price || 0).toLocaleString('id-ID')}
              </p>
            </div>
          </div>
          <Link
            to={`/produk/${conversation.product.slug}`}
            className="shrink-0 rounded-lg border border-neutral-200 px-3 py-1 text-[11px] font-semibold text-primary-500 hover:bg-neutral-100"
          >
            Lihat Produk
          </Link>
        </div>
      )}

      {/* C. AREA PESAN */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-3">
        {hasMore && (
          <div className="text-center pb-2">
            <button
              type="button"
              disabled={loadingOlder}
              onClick={onLoadOlder}
              className="cursor-pointer rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-[12px] font-semibold text-primary-400 hover:bg-neutral-100 disabled:opacity-50"
            >
              {loadingOlder ? 'Memuat pesan...' : 'Muat pesan sebelumnya'}
            </button>
          </div>
        )}

        {loadingMessages ? (
          <div className="py-12 text-center text-body-3 text-neutral-400">
            Memuat riwayat percakapan...
          </div>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-body-3 font-semibold text-neutral-500">
              Belum ada pesan
            </p>
            <p className="mt-1 text-[12px] text-neutral-400">
              Kirim pesan pertama untuk mulai berdiskusi dengan {cp.name}.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMine = String(msg.sender_id) === String(currentUserId);
            const prevMsg = index > 0 ? messages[index - 1] : null;
            const showDate =
              !prevMsg || dateKey(prevMsg.created_at) !== dateKey(msg.created_at);

            return (
              <React.Fragment key={msg.id}>
                {showDate && (
                  <div className="flex justify-center py-2">
                    <span className="rounded-full border border-neutral-200 bg-white px-3 py-0.5 text-[11px] font-medium text-neutral-400">
                      {formatDateDivider(msg.created_at)}
                    </span>
                  </div>
                )}

                <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[78%] sm:max-w-[68%] space-y-1 ${
                      isMine ? 'items-end' : 'items-start'
                    }`}
                  >
                    {/* Inline Product Card jika pesan menyertakan produk */}
                    {msg.product && (
                      <Link
                        to={`/produk/${msg.product.slug}`}
                        className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-2.5 shadow-xs hover:border-primary-300 transition"
                      >
                        <img
                          src={msg.product.image || fallbackImg}
                          alt={msg.product.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover border border-neutral-200"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-bold text-primary-500">
                            {msg.product.name}
                          </p>
                          <p className="text-[12px] font-extrabold text-primary-400 tabular-nums">
                            Rp {Number(msg.product.price || 0).toLocaleString('id-ID')}
                          </p>
                        </div>
                      </Link>
                    )}

                    {/* Lampiran Gambar */}
                    {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                      <div className="space-y-1.5">
                        {msg.attachments.map((att) => (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => setLightboxUrl(att.file_url)}
                            className="block cursor-pointer overflow-hidden rounded-xl border border-neutral-200 bg-white"
                          >
                            <img
                              src={att.file_url}
                              alt={att.original_name || 'Lampiran gambar'}
                              className="max-h-60 w-auto object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Bubble Teks (plain text, anti-XSS) */}
                    {msg.content && (
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-body-3 leading-relaxed whitespace-pre-wrap break-words ${
                          isMine
                            ? 'rounded-br-md bg-primary-400 text-white'
                            : 'rounded-bl-md border border-neutral-200 bg-white text-neutral-500'
                        }`}
                      >
                        {msg.content}
                      </div>
                    )}

                    {/* Timestamp & Read Receipt */}
                    <div
                      className={`flex items-center gap-1.5 px-1 text-[11px] text-neutral-400 ${
                        isMine ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <span className="tabular-nums">{formatClock(msg.created_at)}</span>
                      {isMine && (
                        <span
                          className={
                            msg.is_read ? 'font-semibold text-primary-400' : 'text-neutral-400'
                          }
                        >
                          {msg.is_read ? '✓✓ Dibaca' : '✓ Terkirim'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}

        {/* Indikator Typing */}
        {typingUser && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-3.5 py-2 text-[12px] text-neutral-400">
              {typingUser} sedang mengetik...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* D. INPUT PESAN */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-neutral-200 bg-white px-4 py-3 shrink-0"
      >
        {(localError || sendError) && (
          <p className="mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[12px] text-red-700">
            {localError || sendError}
          </p>
        )}

        {filePreviewUrl && (
          <div className="mb-2.5 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-100/70 p-2">
            <img
              src={filePreviewUrl}
              alt="Pratinjau gambar"
              className="h-12 w-12 rounded-lg object-cover border border-neutral-200"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-primary-500">
                {selectedFile?.name}
              </p>
              <p className="text-[11px] text-neutral-400">Siap dikirim</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="cursor-pointer rounded-lg px-2 py-1 text-[12px] font-semibold text-neutral-400 hover:bg-white hover:text-red-600"
            >
              Batal
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={sending}
            onClick={() => fileInputRef.current?.click()}
            title="Unggah gambar (JPG/PNG/WebP maks 3MB)"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-500 transition hover:border-primary-400 hover:text-primary-400 disabled:opacity-50"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="8.5" cy="10" r="1.5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-4.5-4.5L9 18" />
            </svg>
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              triggerTyping();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pesan... (Enter kirim, Shift+Enter baris baru)"
            className="max-h-32 min-h-[40px] flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-100/70 px-3.5 py-2 text-body-3 text-neutral-500 placeholder:text-neutral-400 outline-none transition focus:border-primary-400 focus:bg-white"
          />

          <button
            type="submit"
            disabled={sending || (!text.trim() && !selectedFile)}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary-400 px-4 text-body-3 font-bold text-white transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? 'Mengirim...' : 'Kirim'}
          </button>
        </div>
      </form>

      {/* Lightbox Pratinjau Gambar */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          onClick={() => setLightboxUrl('')}
        >
          <img
            src={lightboxUrl}
            alt="Gambar penuh"
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
