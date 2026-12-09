import React from 'react';

function formatShortTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function getInitials(name) {
  return (name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default function ChatSidebar({
  conversations,
  activeId,
  searchQuery,
  onSearchChange,
  onSelect,
  loading,
}) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-neutral-200 bg-white">
      {/* Header & Search */}
      <div className="border-b border-neutral-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-body-1 font-bold text-primary-500">Pesan</h1>
          <span className="text-[12px] font-medium text-neutral-400 tabular-nums">
            {conversations.length} percakapan
          </span>
        </div>

        <div className="relative mt-3">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari toko, pembeli, atau pesan..."
            className="h-9 w-full rounded-lg border border-neutral-200 bg-neutral-100/70 pl-9 pr-3 text-body-3 text-neutral-500 placeholder:text-neutral-400 outline-none transition focus:border-primary-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Daftar Percakapan */}
      <div className="flex-1 overflow-y-auto divide-y divide-neutral-200/70">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="h-10 w-10 rounded-full bg-neutral-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-28 rounded bg-neutral-200" />
                  <div className="h-3 w-44 rounded bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-body-3 font-semibold text-neutral-500">
              {searchQuery ? 'Percakapan tidak ditemukan' : 'Belum ada percakapan'}
            </p>
            <p className="mt-1 text-[12px] text-neutral-400">
              {searchQuery
                ? 'Coba kata kunci lain.'
                : 'Mulai chat penjual langsung dari halaman detail produk.'}
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = Number(activeId) === Number(conv.id);
            const cp = conv.counterpart;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv.id)}
                className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                  isActive
                    ? 'bg-primary-100/25 border-l-3 border-l-primary-400'
                    : 'hover:bg-neutral-100/60 border-l-3 border-l-transparent'
                }`}
              >
                {/* Avatar + Online Indicator */}
                <div className="relative shrink-0">
                  {cp.avatar ? (
                    <img
                      src={cp.avatar}
                      alt={cp.name}
                      className="h-10 w-10 rounded-full border border-neutral-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-[12px] font-bold text-white">
                      {getInitials(cp.name)}
                    </div>
                  )}
                  {cp.isOnline && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p
                      className={`truncate text-body-3 ${
                        conv.unreadCount > 0 || isActive
                          ? 'font-bold text-primary-500'
                          : 'font-semibold text-neutral-500'
                      }`}
                    >
                      {cp.name}
                    </p>
                    <span className="shrink-0 text-[11px] text-neutral-400 tabular-nums">
                      {formatShortTime(conv.lastMessageAt)}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-[12px] ${
                        conv.unreadCount > 0
                          ? 'font-semibold text-neutral-500'
                          : 'text-neutral-400'
                      }`}
                    >
                      {conv.lastMessage?.content || 'Mulai percakapan...'}
                    </p>

                    {conv.unreadCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary-400 px-1.5 text-[11px] font-bold text-white tabular-nums">
                        {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
