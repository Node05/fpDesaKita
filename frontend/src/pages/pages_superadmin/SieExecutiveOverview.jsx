import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  EmptyDataState,
  formatCompactRupiah,
  formatGrowthText,
  formatRupiah,
  getGrowthColor,
} from './sieUtils';

function GmvTooltip({ active, payload, label, metric }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-3 font-bold text-primary-500 tabular-nums">
        {metric === 'gmv'
          ? formatRupiah(row.gmv)
          : `${row.paidOrders} lunas (${row.totalOrders} total)`}
      </p>
      <p className="mt-0.5 text-[10px] text-primary-400">Klik titik untuk drill-down</p>
    </div>
  );
}

function UmkmLineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-3 font-bold text-primary-500 tabular-nums">
        {row.cumulativeUmkm} total UMKM (+{row.newUmkm} baru)
      </p>
    </div>
  );
}

function CategoryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-3 font-bold text-primary-500 tabular-nums">
        {formatRupiah(row.gmv)}
      </p>
      <p className="mt-0.5 text-[11px] text-neutral-400">
        {row.unitsSold} unit • {row.paidOrders} pesanan • Klik untuk detail
      </p>
    </div>
  );
}

const SEVERITY_DOT = {
  critical: 'bg-red-500',
  warning: 'bg-amber-500',
  positive: 'bg-emerald-500',
  info: 'bg-primary-400',
};

function formatWibClock(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  });
}

export default function SieExecutiveOverview({
  data,
  onNavigateTab,
  onOpenDrilldown,
}) {
  const [trendMetric, setTrendMetric] = useState('gmv');
  const {
    meta,
    executiveOverview: ov,
    businessPerformance: bp,
    umkmIntelligence: umkm,
    productIntelligence: pi,
    operationalIntelligence: op,
    executiveInsights: insights,
  } = data;

  const todoItems = [
    {
      value: op.unprocessedOrders.verifyingCount,
      label: 'Perlu Verifikasi',
      drilldown: { type: 'orders', status: 'verifying', title: 'Pesanan Menunggu Verifikasi' },
    },
    {
      value: op.unprocessedOrders.pendingCount,
      label: 'Belum Dibayar',
      drilldown: { type: 'orders', status: 'pending', title: 'Pesanan Belum Dibayar (Pending)' },
    },
    {
      value: ov.paidOrdersCount,
      label: 'Transaksi Lunas',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    },
    {
      value: op.problematicOrders.count,
      label: 'Transaksi Bermasalah',
      drilldown: { type: 'orders', status: 'problematic', title: 'Transaksi Gagal / Kedaluwarsa' },
    },
    {
      value: op.pendingUmkm.count,
      label: 'UMKM Menunggu',
      drilldown: { type: 'umkm', status: 'pending', title: 'UMKM Menunggu Verifikasi' },
    },
    {
      value: umkm.statusCounts.withoutTransactions,
      label: 'UMKM Tanpa Order',
      drilldown: { type: 'umkm', status: 'idle', title: 'UMKM Aktif Tanpa Transaksi' },
    },
    {
      value: pi.summary.unavailableProducts,
      label: 'Produk Tidak Tersedia',
      drilldown: { type: 'products', status: 'unavailable', title: 'Produk Berstatus Tidak Tersedia' },
    },
    {
      value: pi.summary.pendingModeration,
      label: 'Produk Moderasi',
      drilldown: { type: 'products', status: 'pending', title: 'Produk Menunggu Moderasi' },
    },
  ];

  const handleTrendChartClick = (state) => {
    const point = state?.activePayload?.[0]?.payload;
    if (!point?.bucketKey) return;
    onOpenDrilldown({
      type: 'orders',
      status: 'all',
      bucketKey: point.bucketKey,
      title: `Transaksi Tanggal ${point.label}`,
    });
  };

  const handleCategoryBarClick = (entry) => {
    if (!entry?.id) return;
    onOpenDrilldown({
      type: 'category',
      categoryId: entry.id,
      title: `Transaksi Lunas Kategori ${entry.name}`,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
      {/* KOLOM UTAMA (Shopee Center Canvas — 9 kolom) */}
      <div className="space-y-5 xl:col-span-9">
        {/* 1. PERLU DITINDAKLANJUTI (Shopee To Do List 2x4 Grid) */}
        <section className="rounded-lg border border-neutral-200 bg-white">
          <div className="px-6 pt-5 pb-3">
            <h2 className="text-body-1 font-bold text-primary-500">
              Perlu Ditindaklanjuti
            </h2>
            <p className="text-[12px] text-neutral-400">
              Klik angka untuk melihat detail data sumber secara langsung
            </p>
          </div>

          <div className="grid grid-cols-2 gap-y-5 px-4 pb-6 pt-2 sm:grid-cols-4">
            {todoItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onOpenDrilldown(item.drilldown)}
                className="group cursor-pointer rounded-lg px-2 py-2 text-center transition-colors hover:bg-neutral-100/80"
              >
                <p className="text-[22px] font-bold leading-tight text-primary-400 tabular-nums group-hover:text-primary-500">
                  {item.value}
                </p>
                <p className="mt-1 text-[12px] font-medium text-neutral-500">
                  {item.label}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* 2. WAWASAN BISNIS (Shopee Business Insights Split Card) */}
        <section className="rounded-lg border border-neutral-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-6 py-4">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-body-1 font-bold text-primary-500">
                Wawasan Bisnis
              </h2>
              <span className="text-[12px] text-neutral-400">
                Data real-time s/d GMT+7 {formatWibClock(meta?.generatedAt)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5 text-[12px]">
                {[
                  { id: 'gmv', label: 'GMV' },
                  { id: 'paidOrders', label: 'Pesanan' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrendMetric(opt.id)}
                    className={`cursor-pointer rounded px-2.5 py-0.5 font-semibold transition-colors ${
                      trendMetric === opt.id
                        ? 'bg-white text-primary-500 shadow-xs'
                        : 'text-neutral-400 hover:text-neutral-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('keuangan')}
                className="cursor-pointer text-[12px] font-semibold text-primary-400 hover:underline"
              >
                Selengkapnya &rsaquo;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-neutral-200 lg:grid-cols-12 lg:divide-y-0 lg:divide-x">
            {/* Kiri: Primary Metric + AreaChart */}
            <div className="p-6 lg:col-span-6">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-[12px] text-neutral-400">
                    {trendMetric === 'gmv' ? 'Total GMV (Lunas)' : 'Transaksi Lunas'}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDrilldown({
                        type: 'orders',
                        status: 'paid',
                        title: 'Transaksi Lunas Periode Ini',
                      })
                    }
                    className="mt-0.5 cursor-pointer text-left text-[24px] font-bold tracking-tight text-primary-500 tabular-nums hover:text-primary-400"
                  >
                    {trendMetric === 'gmv'
                      ? formatRupiah(ov.totalGmv)
                      : `${ov.paidOrdersCount} transaksi`}
                  </button>
                </div>
                <p
                  className={`text-[12px] font-semibold ${getGrowthColor(
                    trendMetric === 'gmv' ? ov.gmvGrowthPct : ov.ordersGrowthPct
                  )}`}
                >
                  {formatGrowthText(
                    trendMetric === 'gmv' ? ov.gmvGrowthPct : ov.ordersGrowthPct
                  )}
                </p>
              </div>

              <div className="mt-4 h-44 w-full">
                {bp.gmvAndOrderTrend.length === 0 ? (
                  <EmptyDataState />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={bp.gmvAndOrderTrend}
                      onClick={handleTrendChartClick}
                      margin={{ top: 6, right: 8, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="shopeeDesaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0062FF" stopOpacity={0.14} />
                          <stop offset="100%" stopColor="#0062FF" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#94A3B8', fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                        width={46}
                        tick={{ fill: '#94A3B8', fontSize: 11 }}
                        tickFormatter={(v) =>
                          trendMetric === 'gmv' ? formatCompactRupiah(v) : `${v}`
                        }
                      />
                      <Tooltip content={<GmvTooltip metric={trendMetric} />} />
                      <Area
                        type="monotone"
                        dataKey={trendMetric}
                        stroke="#0062FF"
                        strokeWidth={2}
                        fill="url(#shopeeDesaFill)"
                        dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#0062FF', strokeWidth: 1.8 }}
                        activeDot={{ r: 5, fill: '#0062FF', stroke: '#FFFFFF', strokeWidth: 2, cursor: 'pointer' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Kanan: 2x2 Shopee KPI Grid */}
            <div className="grid grid-cols-2 divide-y divide-neutral-200 lg:col-span-6">
              <button
                type="button"
                onClick={() =>
                  onOpenDrilldown({
                    type: 'orders',
                    status: 'all',
                    title: 'Semua Pesanan Periode Ini',
                  })
                }
                className="cursor-pointer p-5 text-left transition-colors hover:bg-neutral-100/50 border-r border-neutral-200"
              >
                <p className="text-[12px] text-neutral-400">Volume Transaksi</p>
                <p className="mt-1.5 text-[22px] font-bold text-primary-500 tabular-nums">
                  {ov.paidOrdersCount}
                </p>
                <p className={`mt-1 text-[11px] font-medium ${getGrowthColor(ov.ordersGrowthPct)}`}>
                  {ov.allOrdersCount} total • {formatGrowthText(ov.ordersGrowthPct, '')}
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenDrilldown({
                    type: 'umkm',
                    status: 'active',
                    title: 'Daftar Mitra UMKM Aktif',
                  })
                }
                className="cursor-pointer p-5 text-left transition-colors hover:bg-neutral-100/50"
              >
                <p className="text-[12px] text-neutral-400">UMKM Aktif</p>
                <p className="mt-1.5 text-[22px] font-bold text-primary-500 tabular-nums">
                  {ov.activeUmkmCount}
                </p>
                <p className={`mt-1 text-[11px] font-medium ${getGrowthColor(ov.umkmGrowthPct)}`}>
                  +{ov.newUmkmCount} baru di periode ini
                </p>
              </button>

              <div className="border-r border-neutral-200 p-5">
                <p className="text-[12px] text-neutral-400">Average Order Value</p>
                <p className="mt-1.5 text-[20px] font-bold text-primary-500 tabular-nums">
                  {ov.paidOrdersCount > 0 ? formatRupiah(ov.aov) : 'Rp 0'}
                </p>
                <p className={`mt-1 text-[11px] font-medium ${getGrowthColor(ov.aovGrowthPct)}`}>
                  {ov.paidOrdersCount > 0
                    ? formatGrowthText(ov.aovGrowthPct)
                    : 'Belum ada pesanan lunas'}
                </p>
              </div>

              <div className="p-5">
                <p className="text-[12px] text-neutral-400">Conversion Rate</p>
                <p className="mt-1.5 text-[20px] font-bold text-primary-500 tabular-nums">
                  {ov.conversionRate.available ? `${ov.conversionRate.value}%` : '—'}
                </p>
                <p className="mt-1 text-[11px] text-neutral-400">
                  {ov.conversionRate.available
                    ? `Dari ${ov.conversionRate.views} kunjungan`
                    : 'Data kunjungan belum tersedia'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PERTUMBUHAN UMKM (LineChart) + PERFORMA KATEGORI (BarChart) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-lg border border-neutral-200 bg-white p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-body-2 font-bold text-primary-500">
                  Pertumbuhan Mitra UMKM
                </h2>
                <p className="text-[12px] text-neutral-400">
                  Akumulasi UMKM terdaftar pada periode terpilih
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('umkm')}
                className="cursor-pointer text-[12px] font-semibold text-primary-400 hover:underline"
              >
                Detail &rsaquo;
              </button>
            </div>

            <div className="mt-4 h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={bp.umkmGrowthTrend}
                  margin={{ top: 6, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={36}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <Tooltip content={<UmkmLineTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="cumulativeUmkm"
                    stroke="#003D99"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#003D99', strokeWidth: 1.8 }}
                    activeDot={{ r: 4.5, fill: '#003D99' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-lg border border-neutral-200 bg-white p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-body-2 font-bold text-primary-500">
                  Performa per Kategori
                </h2>
                <p className="text-[12px] text-neutral-400">
                  Klik batang kategori untuk melihat transaksi sumber
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('produk')}
                className="cursor-pointer text-[12px] font-semibold text-primary-400 hover:underline"
              >
                Produk &rsaquo;
              </button>
            </div>

            <div className="mt-4 h-48 w-full">
              {bp.categoryPerformance.length === 0 ? (
                <EmptyDataState />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={bp.categoryPerformance}
                    layout="vertical"
                    margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                    <XAxis
                      type="number"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      tickFormatter={(v) => formatCompactRupiah(v)}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      width={106}
                      tick={{ fill: '#334155', fontSize: 11 }}
                    />
                    <Tooltip content={<CategoryTooltip />} />
                    <Bar
                      dataKey="gmv"
                      fill="#0062FF"
                      radius={[0, 5, 5, 0]}
                      barSize={14}
                      cursor="pointer"
                      onClick={handleCategoryBarClick}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* RIGHT RAIL (Shopee Announcements & Status Slot — 3 kolom) */}
      <div className="space-y-5 xl:col-span-3">
        {/* Executive Insights Rail */}
        <section className="rounded-lg border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <h2 className="text-body-2 font-bold text-primary-500">
              Executive Insights
            </h2>
            <span className="text-[11px] font-semibold text-neutral-400 tabular-nums">
              {insights.length} temuan
            </span>
          </div>

          {insights.length === 0 ? (
            <EmptyDataState message="Belum ada temuan khusus." />
          ) : (
            <div className="divide-y divide-neutral-200">
              {insights.map((ins) => (
                <div key={ins.id} className="px-5 py-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-neutral-400">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        SEVERITY_DOT[ins.severity] || SEVERITY_DOT.info
                      }`}
                    />
                    <span>{ins.category}</span>
                  </div>
                  <p className="mt-1 text-body-3 font-bold leading-snug text-primary-500">
                    {ins.title}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-neutral-400">
                    {ins.recommendation}
                  </p>
                  {ins.drilldown && (
                    <button
                      type="button"
                      onClick={() => onOpenDrilldown(ins.drilldown)}
                      className="mt-2 cursor-pointer text-[12px] font-semibold text-primary-400 hover:underline"
                    >
                      Lihat data sumber &rsaquo;
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pemerataan UMKM Summary Card */}
        <section className="rounded-lg border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-body-2 font-bold text-primary-500">
              Pemerataan UMKM
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('umkm')}
              className="cursor-pointer text-[12px] font-semibold text-primary-400 hover:underline"
            >
              Detail &rsaquo;
            </button>
          </div>

          <p className="mt-3 text-[20px] font-bold text-primary-500">
            {umkm.equityAnalysis.equityStatus}
          </p>
          <p className="mt-0.5 text-[12px] text-neutral-400 tabular-nums">
            Indeks Gini:{' '}
            <span className="font-semibold text-neutral-500">
              {umkm.equityAnalysis.giniIndex !== null
                ? umkm.equityAnalysis.giniIndex
                : 'N/A'}
            </span>
          </p>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-neutral-400">Partisipasi transaksi</span>
              <span className="font-semibold text-primary-500 tabular-nums">
                {umkm.equityAnalysis.participationRatePct}%
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                style={{ width: `${Math.min(100, umkm.equityAnalysis.participationRatePct)}%` }}
                className="h-full rounded-full bg-primary-400"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-neutral-400 tabular-nums">
              {umkm.equityAnalysis.transactingUmkmCount} dari {umkm.equityAnalysis.activeUmkmCount} UMKM aktif bertransaksi
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
