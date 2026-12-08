import React, { useState } from 'react';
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
import { DataUnavailableNote, EmptyDataState, formatRupiah } from './sieUtils';

function CategoryDemandTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
        {row.unitsSold} unit terjual
      </p>
      <p className="mt-0.5 text-[11px] text-neutral-400">
        GMV {formatRupiah(row.gmv)} • {row.productCount} produk
      </p>
    </div>
  );
}

export default function SieProductIntelligence({ data }) {
  const [rankMode, setRankMode] = useState('selling');
  const { productIntelligence: pi } = data;
  const activeRankList = rankMode === 'selling' ? pi.topSelling : pi.topGmv;

  return (
    <div className="space-y-6">
      {/* 1. RINGKASAN KATALOG PRODUK */}
      <section className="rounded-2xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-body-1 font-bold text-primary-500">
            Ringkasan Katalog Produk
          </h2>
        </div>

        <div className="grid grid-cols-2 divide-y divide-neutral-200 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Total Produk</p>
            <p className="mt-1.5 text-[24px] font-bold text-primary-500 tabular-nums">
              {pi.summary.totalProducts}
            </p>
          </div>
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Tersedia (Available)</p>
            <p className="mt-1.5 text-[24px] font-bold text-primary-500 tabular-nums">
              {pi.summary.availableProducts}
            </p>
          </div>
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Tidak Tersedia</p>
            <p className="mt-1.5 text-[24px] font-bold text-amber-700 tabular-nums">
              {pi.summary.unavailableProducts}
            </p>
          </div>
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Tanpa Transaksi</p>
            <p className="mt-1.5 text-[24px] font-bold text-neutral-500 tabular-nums">
              {pi.summary.withoutTransactionsCount}
            </p>
          </div>
        </div>

        {!pi.stockTracking.available && (
          <div className="border-t border-neutral-200 px-6 py-4">
            <DataUnavailableNote
              label="Monitoring Stok Menipis"
              reason={pi.stockTracking.reason}
            />
          </div>
        )}
      </section>

      {/* 2. TOP 10 PRODUK TERLARIS / GMV TERTINGGI */}
      <section className="rounded-2xl border border-neutral-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-4">
          <div>
            <h2 className="text-body-1 font-bold text-primary-500">
              {rankMode === 'selling' ? '10 Produk Terlaris' : '10 Produk GMV Tertinggi'}
            </h2>
            <p className="text-body-3 text-neutral-400">
              Dihitung dari pesanan lunas pada periode terpilih
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 text-body-3">
            {[
              { id: 'selling', label: 'Unit Terlaris' },
              { id: 'gmv', label: 'GMV Tertinggi' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRankMode(opt.id)}
                className={`cursor-pointer rounded-md px-3 py-1 font-semibold transition-colors ${
                  rankMode === opt.id
                    ? 'bg-white text-primary-500 shadow-xs'
                    : 'text-neutral-400 hover:text-neutral-500'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {activeRankList.length === 0 ? (
          <EmptyDataState message="Belum ada produk terjual (lunas) pada periode ini." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-body-3">
              <thead className="border-b border-neutral-200 bg-neutral-100/60 text-[12px] font-semibold text-neutral-400">
                <tr>
                  <th className="px-6 py-3">#</th>
                  <th className="px-4 py-3">Produk</th>
                  <th className="px-4 py-3">UMKM</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3 text-right">Terjual</th>
                  <th className="px-6 py-3 text-right">GMV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {activeRankList.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-neutral-100/40">
                    <td className="px-6 py-3.5 font-semibold text-neutral-400 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/produk/${item.slug}`}
                        className="font-semibold text-primary-500 hover:underline"
                      >
                        {item.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-neutral-500">{item.umkmName}</td>
                    <td className="px-4 py-3.5 text-neutral-400">{item.categoryName}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-primary-500 tabular-nums">
                      {item.unitsSold} unit
                    </td>
                    <td className="px-6 py-3.5 text-right font-bold text-primary-500 tabular-nums">
                      {formatRupiah(item.gmv)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. KATEGORI PALING DIMINATI + PRODUK TANPA TRANSAKSI */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-body-1 font-bold text-primary-500">
            Kategori Paling Diminati
          </h2>
          <p className="mt-0.5 text-body-3 text-neutral-400">
            Berdasarkan jumlah unit terjual pada periode terpilih
          </p>

          <div className="mt-5 h-56 w-full">
            {pi.topCategories.length === 0 ? (
              <EmptyDataState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pi.topCategories}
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
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={110}
                    tick={{ fill: '#334155', fontSize: 12 }}
                  />
                  <Tooltip content={<CategoryDemandTooltip />} />
                  <Bar dataKey="unitsSold" fill="#0062FF" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white lg:col-span-7">
          <div className="border-b border-neutral-200 px-6 py-4">
            <h2 className="text-body-1 font-bold text-primary-500">
              Produk Tanpa Transaksi ({pi.summary.withoutTransactionsCount})
            </h2>
            <p className="text-body-3 text-neutral-400">
              Produk di katalog yang belum mencatat penjualan lunas di periode ini
            </p>
          </div>

          {pi.withoutTransactions.length === 0 ? (
            <EmptyDataState message="Semua produk di katalog sudah memiliki transaksi." />
          ) : (
            <div className="divide-y divide-neutral-200 max-h-80 overflow-y-auto">
              {pi.withoutTransactions.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/produk/${item.slug}`}
                      className="block truncate text-body-3 font-semibold text-primary-500 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="truncate text-[12px] text-neutral-400">
                      {item.umkmName} • {item.categoryName}
                      {item.availability === 'unavailable' ? ' • Tidak tersedia' : ''}
                    </p>
                  </div>
                  <p className="shrink-0 text-body-3 font-semibold text-neutral-500 tabular-nums">
                    {formatRupiah(item.price)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
