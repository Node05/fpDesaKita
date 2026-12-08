import React from 'react';

export function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

export function formatCompactRupiah(val) {
  const num = Number(val || 0);
  if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)} M`;
  if (num >= 1000000) return `${(num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 1)} jt`;
  if (num >= 1000) return `${Math.round(num / 1000)} rb`;
  return `${num}`;
}

export function formatDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatGrowthText(pct, suffix = 'vs periode lalu') {
  if (pct === null || pct === undefined) return 'Belum ada pembanding periode lalu';
  if (pct === 0) return `0% ${suffix}`;
  return `${pct > 0 ? '+' : ''}${pct}% ${suffix}`;
}

export function getGrowthColor(pct) {
  if (pct === null || pct === undefined || pct === 0) return 'text-neutral-400';
  return pct > 0 ? 'text-emerald-700' : 'text-red-600';
}

export const ORDER_STATUS_META = {
  paid: { label: 'Lunas', dotClass: 'bg-emerald-500', textClass: 'text-emerald-700' },
  verifying: { label: 'Menunggu Verifikasi', dotClass: 'bg-primary-400', textClass: 'text-primary-500' },
  pending: { label: 'Pending', dotClass: 'bg-amber-500', textClass: 'text-amber-700' },
  failed: { label: 'Gagal / Dibatalkan', dotClass: 'bg-red-500', textClass: 'text-red-600' },
  expired: { label: 'Kedaluwarsa', dotClass: 'bg-red-500', textClass: 'text-red-600' },
};

export function EmptyDataState({ message = 'Belum ada data pada periode ini.' }) {
  return (
    <div className="px-6 py-10 text-center text-body-3 text-neutral-400">
      {message}
    </div>
  );
}

export function DataUnavailableNote({ label, reason }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-100/60 px-4 py-3">
      <p className="text-body-3 font-semibold text-neutral-500">{label}: Data belum tersedia</p>
      <p className="mt-0.5 text-[12px] text-neutral-400">{reason}</p>
    </div>
  );
}
