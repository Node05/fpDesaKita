import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminSieDrilldown } from '../../services/api';
import { formatDateTime, formatRupiah, ORDER_STATUS_META } from './sieUtils';

export default function SieDrilldownModal({
  config,
  appliedFilter,
  busyOrderCode,
  onVerifyOrder,
  onClose,
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!config) return;
    let active = true;
    setLoading(true);
    setError('');
    getAdminSieDrilldown({
      ...appliedFilter,
      type: config.type,
      status: config.status,
      bucketKey: config.bucketKey,
      categoryId: config.categoryId,
    })
      .then((res) => {
        if (!active) return;
        setRows(Array.isArray(res?.rows) ? res.rows : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Gagal memuat detail data sumber.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [config, appliedFilter]);

  if (!config) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div>
            <h3 className="text-body-1 font-bold text-primary-500">
              {config.title || 'Detail Data Sumber'}
            </h3>
            <p className="text-[12px] text-neutral-400">
              Drill-down data aktual PostgreSQL ({rows.length} baris ditampilkan)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-body-2 font-semibold text-neutral-400 hover:bg-neutral-100 hover:text-neutral-500"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="px-6 py-12 text-center text-body-3 text-neutral-400">
              Memuat detail data sumber...
            </div>
          ) : error ? (
            <div className="m-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-body-3 text-red-700">
              {error}
            </div>
          ) : rows.length === 0 ? (
            <div className="px-6 py-12 text-center text-body-3 text-neutral-400">
              Tidak ada data sumber pada filter ini.
            </div>
          ) : config.type === 'orders' ? (
            <div className="divide-y divide-neutral-200">
              {rows.map((o) => {
                const meta = ORDER_STATUS_META[o.payment_status] || ORDER_STATUS_META.pending;
                const canVerify =
                  o.payment_status === 'verifying' || o.payment_status === 'pending';
                return (
                  <div
                    key={o.order_code}
                    className="flex flex-col justify-between gap-3 px-6 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-neutral-400">
                        <span className="font-semibold text-neutral-500">{o.order_code}</span>
                        <span>•</span>
                        <span>{formatDateTime(o.created_at)}</span>
                        <span>•</span>
                        <span className={`inline-flex items-center gap-1 font-semibold ${meta.textClass}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-body-3 font-semibold text-primary-500">
                        {o.recipient_name} • {o.item_count} item ({o.payment_method})
                      </p>
                      {o.cancel_reason && (
                        <p className="mt-0.5 text-[12px] text-red-600">
                          Alasan batal: {o.cancel_reason}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-body-3 font-bold text-primary-500 tabular-nums">
                        {formatRupiah(o.total_amount)}
                      </span>
                      {canVerify && onVerifyOrder && (
                        <button
                          type="button"
                          disabled={busyOrderCode === o.order_code}
                          onClick={() => onVerifyOrder(o.order_code)}
                          className="cursor-pointer rounded-md bg-primary-400 px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-primary-500 disabled:opacity-50"
                        >
                          {busyOrderCode === o.order_code ? '...' : 'Verifikasi'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : config.type === 'category' ? (
            <div className="divide-y divide-neutral-200">
              {rows.map((r, idx) => (
                <div
                  key={`${r.order_code}-${idx}`}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-body-3 font-semibold text-primary-500">
                      {r.product_name} ({r.quantity}x)
                    </p>
                    <p className="text-[12px] text-neutral-400">
                      {r.order_code} • {r.umkm_name || 'UMKM'} • {formatDateTime(r.created_at)}
                    </p>
                  </div>
                  <span className="shrink-0 text-body-3 font-bold text-primary-500 tabular-nums">
                    {formatRupiah(r.subtotal)}
                  </span>
                </div>
              ))}
            </div>
          ) : config.type === 'interactions' ? (
            <div className="divide-y divide-neutral-200">
              {rows.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-body-3 font-semibold text-primary-500">
                      {r.product_name || r.umkm_name}
                    </p>
                    <p className="text-[12px] text-neutral-400">
                      {r.umkm_name} • {formatDateTime(r.created_at)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      r.interaction_type === 'view_product'
                        ? 'bg-cyan-50 text-cyan-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {r.interaction_type === 'view_product' ? 'Lihat Produk' : 'Lihat Toko'}
                  </span>
                </div>
              ))}
            </div>
          ) : config.type === 'umkm' ? (
            <div className="divide-y divide-neutral-200">
              {rows.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-body-3 font-semibold text-primary-500">
                      {u.name}
                    </p>
                    <p className="text-[12px] text-neutral-400">
                      {u.village}
                      {u.district ? `, ${u.district}` : ''} • {u.product_count} produk • Status: {u.status}
                    </p>
                  </div>
                  {u.slug && (
                    <Link
                      to={`/toko/${u.slug}`}
                      className="shrink-0 text-[12px] font-semibold text-primary-400 hover:underline"
                    >
                      Buka Toko
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {rows.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/produk/${p.slug}`}
                      className="block truncate text-body-3 font-semibold text-primary-500 hover:underline"
                    >
                      {p.name}
                    </Link>
                    <p className="text-[12px] text-neutral-400">
                      {p.umkm_name} • {p.category_name} • {p.availability}
                    </p>
                  </div>
                  <span className="shrink-0 text-body-3 font-bold text-primary-500 tabular-nums">
                    {formatRupiah(p.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
