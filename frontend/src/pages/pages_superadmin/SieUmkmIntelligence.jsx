import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyDataState, formatRupiah } from './sieUtils';

function SimpleCountTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
        {payload[0].value} {unit}
      </p>
    </div>
  );
}

export default function SieUmkmIntelligence({ data }) {
  const { umkmIntelligence: ui } = data;
  const { statusCounts, equityAnalysis, ranking, umkmWithoutTransactions, byVillage, byCategory } = ui;

  return (
    <div className="space-y-6">
      {/* 1. STATUS UMKM & PEMERATAAN */}
      <section className="rounded-2xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-body-1 font-bold text-primary-500">
            Status &amp; Pemerataan Transaksi UMKM
          </h2>
          <p className="text-body-3 text-neutral-400">
            Mengukur apakah pertumbuhan transaksi tersebar merata ke seluruh UMKM desa
          </p>
        </div>

        <div className="grid grid-cols-2 divide-y divide-neutral-200 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">UMKM Aktif</p>
            <p className="mt-1.5 text-[24px] font-bold text-primary-500 tabular-nums">
              {statusCounts.active}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400">
              Dari {statusCounts.total} total terdaftar
            </p>
          </div>

          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Belum Ada Transaksi</p>
            <p className="mt-1.5 text-[24px] font-bold text-amber-700 tabular-nums">
              {statusCounts.withoutTransactions}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400">
              UMKM aktif tanpa order lunas
            </p>
          </div>

          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Menunggu / Tidak Aktif</p>
            <p className="mt-1.5 text-[24px] font-bold text-primary-500 tabular-nums">
              {statusCounts.pending} / {statusCounts.inactive}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400">
              Pending verifikasi / ditolak
            </p>
          </div>

          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Status Pemerataan</p>
            <p className="mt-1.5 text-[20px] font-bold text-primary-500">
              {equityAnalysis.equityStatus}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400 tabular-nums">
              {equityAnalysis.giniIndex !== null
                ? `Indeks Gini ${equityAnalysis.giniIndex} • Top 1: ${equityAnalysis.top1SharePct}%`
                : 'Belum ada transaksi lunas'}
            </p>
          </div>
        </div>

        {/* Equity Detail Strip */}
        <div className="grid grid-cols-1 gap-4 border-t border-neutral-200 bg-neutral-100/40 px-6 py-4 sm:grid-cols-3">
          <div>
            <p className="text-[12px] text-neutral-400">Partisipasi Transaksi UMKM</p>
            <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
              {equityAnalysis.transactingUmkmCount} dari {equityAnalysis.activeUmkmCount} UMKM ({equityAnalysis.participationRatePct}%)
            </p>
          </div>
          <div>
            <p className="text-[12px] text-neutral-400">Pangsa GMV Top 1 UMKM</p>
            <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
              {equityAnalysis.top1SharePct !== null ? `${equityAnalysis.top1SharePct}%` : '-'}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-neutral-400">Pangsa GMV Top 3 UMKM</p>
            <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
              {equityAnalysis.top3SharePct !== null ? `${equityAnalysis.top3SharePct}%` : '-'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. DISTRIBUSI UMKM PER DESA & PER KATEGORI */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-6">
          <h2 className="text-body-1 font-bold text-primary-500">
            Distribusi UMKM per Desa
          </h2>
          <div className="mt-4 h-56 w-full">
            {byVillage.length === 0 ? (
              <EmptyDataState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byVillage}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="village"
                    axisLine={false}
                    tickLine={false}
                    width={116}
                    tick={{ fill: '#334155', fontSize: 12 }}
                  />
                  <Tooltip content={<SimpleCountTooltip unit="UMKM" />} />
                  <Bar dataKey="totalUmkm" fill="#0062FF" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-6">
          <h2 className="text-body-1 font-bold text-primary-500">
            Distribusi UMKM per Kategori
          </h2>
          <div className="mt-4 h-56 w-full">
            {byCategory.length === 0 ? (
              <EmptyDataState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byCategory}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    axisLine={false}
                    tickLine={false}
                    width={116}
                    tick={{ fill: '#334155', fontSize: 12 }}
                  />
                  <Tooltip content={<SimpleCountTooltip unit="UMKM" />} />
                  <Bar dataKey="umkmCount" fill="#003D99" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>

      {/* 3. RANKING UMKM BERDASARKAN GMV & TRANSAKSI */}
      <section className="rounded-2xl border border-neutral-200 bg-white overflow-hidden">
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-body-1 font-bold text-primary-500">
            Peringkat Kinerja UMKM
          </h2>
          <p className="text-body-3 text-neutral-400">
            Diurutkan berdasarkan GMV dan jumlah transaksi lunas pada periode terpilih
          </p>
        </div>

        {ranking.length === 0 ? (
          <EmptyDataState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-body-3">
              <thead className="border-b border-neutral-200 bg-neutral-100/60 text-[12px] font-semibold text-neutral-400">
                <tr>
                  <th className="px-6 py-3">#</th>
                  <th className="px-4 py-3">Nama UMKM</th>
                  <th className="px-4 py-3">Desa</th>
                  <th className="px-4 py-3 text-right">Produk</th>
                  <th className="px-4 py-3 text-right">Transaksi</th>
                  <th className="px-6 py-3 text-right">GMV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {ranking.map((store, idx) => (
                  <tr key={store.id} className="hover:bg-neutral-100/40">
                    <td className="px-6 py-3.5 font-semibold text-neutral-400 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      {store.slug ? (
                        <Link
                          to={`/toko/${store.slug}`}
                          className="font-semibold text-primary-500 hover:underline"
                        >
                          {store.name}
                        </Link>
                      ) : (
                        <span className="font-semibold text-primary-500">{store.name}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-neutral-400">{store.village || '-'}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{store.productCount}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{store.paidOrders}</td>
                    <td className="px-6 py-3.5 text-right font-bold text-primary-500 tabular-nums">
                      {formatRupiah(store.gmv)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. UMKM AKTIF BELUM MEMPEROLEH TRANSAKSI */}
      <section className="rounded-2xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-body-1 font-bold text-primary-500">
            UMKM Aktif Tanpa Transaksi ({statusCounts.withoutTransactions})
          </h2>
          <p className="text-body-3 text-neutral-400">
            Kandidat prioritas untuk pendampingan pemasaran dan promosi desa
          </p>
        </div>

        {umkmWithoutTransactions.length === 0 ? (
          <EmptyDataState message="Seluruh UMKM aktif sudah memperoleh transaksi pada periode ini." />
        ) : (
          <div className="divide-y divide-neutral-200">
            {umkmWithoutTransactions.map((store) => (
              <div
                key={store.id}
                className="flex flex-col justify-between gap-2 px-6 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-body-2 font-semibold text-primary-500">{store.name}</p>
                  <p className="text-body-3 text-neutral-400">
                    {store.village || 'Desa Binaan'} • {store.productCount} produk
                  </p>
                </div>
                {store.slug && (
                  <Link
                    to={`/toko/${store.slug}`}
                    className="text-body-3 font-semibold text-primary-400 hover:underline"
                  >
                    Tinjau Toko
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
