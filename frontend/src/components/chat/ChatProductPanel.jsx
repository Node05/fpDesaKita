import React from 'react';
import { Link } from 'react-router-dom';

const fallbackImg =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=300&q=80';

export default function ChatProductPanel({
  conversation,
  onSendProductCard,
  sending,
  onClose,
}) {
  if (!conversation) return null;
  const { product, counterpart, umkmSlug, umkmName } = conversation;

  return (
    <aside className="flex h-full w-full flex-col border-l border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
        <h2 className="text-body-3 font-bold text-primary-500">Info Percakapan</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel info"
            className="cursor-pointer rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-primary-500"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Info Toko / Lawan Bicara */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Lawan Bicara
          </p>
          <p className="mt-1.5 text-body-2 font-bold text-primary-500">
            {counterpart.name}
          </p>
          <p className="text-[12px] text-neutral-400">{counterpart.subtitle}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-medium text-neutral-500">
            <span
              className={`h-2 w-2 rounded-full ${
                counterpart.isOnline ? 'bg-emerald-500' : 'bg-neutral-300'
              }`}
            />
            {counterpart.isOnline ? 'Sedang online' : 'Offline'}
          </p>

          {umkmSlug && (
            <div className="mt-3">
              <Link
                to={`/toko/${umkmSlug}`}
                className="inline-flex items-center text-[12px] font-semibold text-primary-400 hover:underline"
              >
                Kunjungi {umkmName} &rsaquo;
              </Link>
            </div>
          )}
        </div>

        {/* Konteks Produk */}
        <div className="border-t border-neutral-200 pt-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Produk Terkait
          </p>

          {product ? (
            <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100/50">
              <img
                src={product.image || fallbackImg}
                alt={product.name}
                className="h-36 w-full object-cover"
              />
              <div className="p-3.5">
                <p className="text-body-3 font-bold text-primary-500 leading-snug">
                  {product.name}
                </p>
                <p className="mt-1 text-body-2 font-extrabold text-primary-400 tabular-nums">
                  Rp {Number(product.price || 0).toLocaleString('id-ID')}
                </p>

                <div className="mt-3 flex flex-col gap-2">
                  <Link
                    to={`/produk/${product.slug}`}
                    className="flex h-9 w-full items-center justify-center rounded-lg border border-primary-400 bg-white text-[12px] font-semibold text-primary-400 transition hover:bg-neutral-100"
                  >
                    Lihat Detail Produk
                  </Link>
                  {onSendProductCard && (
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => onSendProductCard(product.id)}
                      className="flex h-9 w-full cursor-pointer items-center justify-center rounded-lg bg-primary-400 text-[12px] font-semibold text-white transition hover:bg-primary-500 disabled:opacity-50"
                    >
                      Kirim Info Produk ke Chat
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[12px] text-neutral-400">
              Belum ada produk tertentu yang ditautkan pada percakapan ini.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
