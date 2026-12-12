import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
} from './sieUtils';

const CATEGORY_COLORS = [
  '#2563EB', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#8B5CF6', // Violet
  '#EC4899', // Rose
  '#06B6D4', // Cyan
  '#6366F1', // Indigo
];

function GmvTooltip({ active, payload, label, metric }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-[13px] font-bold text-slate-900 tabular-nums">
        {metric === 'gmv'
          ? formatRupiah(row.gmv)
          : `${row.paidOrders} lunas (${row.totalOrders} total)`}
      </p>
    </div>
  );
}

function UmkmLineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-[13px] font-bold text-emerald-600 tabular-nums">
        {row.cumulativeUmkm} UMKM (+{row.newUmkm})
      </p>
    </div>
  );
}

function CategoryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-[13px] font-bold text-slate-900 tabular-nums">
        {formatRupiah(row.gmv)}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
        {row.unitsSold} unit &middot; {row.paidOrders} pesanan
      </p>
    </div>
  );
}

function GrowthPill({ value }) {
  if (value === null || value === undefined) {
    return <span className="text-[11px] font-medium text-slate-400">-</span>;
  }
  const positive = value >= 0;
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
        positive
          ? 'bg-emerald-50 text-emerald-600'
          : 'bg-rose-50 text-rose-600'
      }`}
    >
      {formatGrowthText(value)}
    </span>
  );
}

export default function SieExecutiveOverview({
  data,
  onNavigateTab,
  onOpenDrilldown,
}) {
  const [trendMetric, setTrendMetric] = useState('gmv');
  const {
    executiveOverview: ov,
    businessPerformance: bp,
    umkmIntelligence: umkm,
    productIntelligence: pi,
    operationalIntelligence: op,
  } = data;

  const kpiCards = [
    {
      label: 'Total GMV',
      value: formatRupiah(ov.totalGmv),
      growth: ov.gmvGrowthPct,
      accent: 'bg-blue-600',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    },
    {
      label: 'Transaksi Lunas',
      value: String(ov.paidOrdersCount),
      sub: `${ov.allOrdersCount} total`,
      growth: ov.ordersGrowthPct,
      accent: 'bg-emerald-500',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    },
    {
      label: 'Average Order Value',
      value: ov.paidOrdersCount > 0 ? formatRupiah(ov.aov) : '-',
      sub: 'per pesanan',
      growth: null,
      accent: 'bg-violet-500',
      drilldown: { type: 'orders', status: 'paid', title: 'Rincian Nilai Pesanan Lunas' },
    },
    {
      label: 'UMKM Aktif',
      value: String(ov.activeUmkmCount),
      sub: `+${ov.newUmkmCount} baru`,
      growth: null,
      accent: 'bg-amber-500',
      drilldown: { type: 'umkm', status: 'active', title: 'Daftar Mitra UMKM Aktif' },
    },
    {
      label: 'Conversion Rate',
      value: ov.conversionRate?.available ? `${ov.conversionRate.value}%` : '-',
      sub: ov.conversionRate?.available
        ? `${ov.conversionRate.views} kunjungan`
        : 'Belum ada kunjungan',
      growth: null,
      accent: 'bg-cyan-500',
      drilldown: { type: 'interactions', title: 'Rincian Kunjungan & Konversi' },
    },
  ];

  const gmvTrendData = bp?.gmvAndOrderTrend || [];
  const umkmGrowthData = bp?.umkmGrowthTrend || [];
  const categoryData = bp?.categoryPerformance || [];

  const statusTiles = [
    {
      value: op?.pendingUmkm?.count ?? 0,
      label: 'UMKM Menunggu',
      color: 'text-amber-600',
      drilldown: { type: 'umkm', status: 'pending', title: 'UMKM Menunggu Verifikasi' },
    },
    {
      value:
        umkm?.statusCounts?.withoutTransactions ??
        umkm?.umkmWithoutTransactions?.length ??
        0,
      label: 'UMKM 0 Transaksi',
      color: 'text-slate-900',
      drilldown: { type: 'umkm', status: 'idle', title: 'UMKM Belum Bertransaksi' },
    },
    {
      value: op?.problematicOrders?.count ?? 0,
      label: 'Gagal / Batal',
      color: 'text-rose-600',
      drilldown: { type: 'orders', status: 'problematic', title: 'Transaksi Bermasalah / Dibatalkan' },
    },
    {
      value: pi?.summary?.withoutTransactionsCount ?? 0,
      label: 'Produk 0 Transaksi',
      color: 'text-blue-600',
      drilldown: { type: 'products', status: 'idle', title: 'Produk Belum Bertransaksi' },
    },
  ];

  const handleTrendPointClick = (chartState) => {
    const clicked = chartState?.activePayload?.[0]?.payload;
    if (!clicked?.bucketKey) return;
    onOpenDrilldown({
      type: 'orders',
      status: 'paid',
      bucketKey: clicked.bucketKey,
      title: `Transaksi Lunas (${clicked.label})`,
    });
  };

  const handleCategoryBarClick = (entry) => {
    if (!entry?.id) return;
    onOpenDrilldown({
      type: 'category',
      categoryId: entry.id,
      title: `Transaksi Kategori ${entry.name}`,
    });
  };

  return (
    <div className="space-y-5">
      {/* 1. TOP 5 KPI CARDS (Clean White + Subtle Color Accent) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onOpenDrilldown(card.drilldown)}
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 text-left transition hover:border-slate-300 hover:shadow-xs"
          >
            <span className={`absolute inset-x-0 top-0 h-1 ${card.accent}`} />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-slate-500">{card.label}</p>
              <GrowthPill value={card.growth} />
            </div>
            <p className="mt-2.5 text-[24px] font-bold tracking-tight text-slate-900 tabular-nums">
              {card.value}
            </p>
            {card.sub && (
              <p className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">
                {card.sub}
              </p>
            )}
          </button>
        ))}
      </div>

      {/* 2. MAIN TREND CHART + OPERATIONAL SNAPSHOT */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* GMV & Order Trend AreaChart (8 col) */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-slate-900">
              Tren {trendMetric === 'gmv' ? 'GMV' : 'Pesanan Lunas'}
            </h2>

            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[12px]">
              {[
                { id: 'gmv', label: 'GMV' },
                { id: 'paidOrders', label: 'Pesanan' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTrendMetric(tab.id)}
                  className={`cursor-pointer rounded-md px-3 py-1 font-semibold transition ${
                    trendMetric === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            {gmvTrendData.length === 0 ? (
              <EmptyDataState message="Belum ada data tren." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={gmvTrendData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  onClick={handleTrendPointClick}
                >
                  <defs>
                    <linearGradient id="sieBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F1F5F9" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    minTickGap={22}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickFormatter={(v) =>
                      trendMetric === 'gmv' ? formatCompactRupiah(v) : v
                    }
                  />
                  <Tooltip content={<GmvTooltip metric={trendMetric} />} />
                  <Area
                    type="monotone"
                    dataKey={trendMetric}
                    stroke="#2563EB"
                    strokeWidth={2.4}
                    fill="url(#sieBlueGrad)"
                    activeDot={{ r: 5, fill: '#2563EB', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Compact Right Column: Status Counters + Pemerataan + AI Shortcut (4 col) */}
        <div className="space-y-5 xl:col-span-4">
          {/* Quick Status 2x2 */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-[14px] font-bold text-slate-900">Status Cepat</h2>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              {statusTiles.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => onOpenDrilldown(tile.drilldown)}
                  className="cursor-pointer rounded-lg border border-slate-100 bg-[#FAFBFD] px-3.5 py-3 text-left transition hover:border-slate-200 hover:bg-slate-50"
                >
                  <p className={`text-[20px] font-bold leading-tight tabular-nums ${tile.color}`}>
                    {tile.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {tile.label}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Compact Pemerataan + AI Shortcut */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-bold text-slate-900">Pemerataan UMKM</h2>
              <span className="text-[12px] font-bold text-slate-700 tabular-nums">
                Gini {umkm.equityAnalysis.giniIndex ?? 'N/A'}
              </span>
            </div>

            <div className="mt-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-slate-500">
                  {umkm.equityAnalysis.equityStatus}
                </span>
                <span className="font-bold text-emerald-600 tabular-nums">
                  {umkm.equityAnalysis.participationRatePct}% aktif
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{
                    width: `${Math.min(100, umkm.equityAnalysis.participationRatePct)}%`,
                  }}
                  className="h-full rounded-full bg-emerald-500"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
              <button
                type="button"
                onClick={() => onNavigateTab('ai')}
                className="cursor-pointer text-[12px] font-semibold text-blue-600 hover:underline"
              >
                Buka Analisis AI &rsaquo;
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('umkm')}
                className="cursor-pointer text-[12px] font-semibold text-slate-500 hover:text-slate-900"
              >
                Detail UMKM &rsaquo;
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* 3. COLORFUL SECONDARY CHARTS (UMKM Growth Emerald + Multi-Color Category Bars) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Pertumbuhan UMKM (Emerald LineChart) */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-slate-900">
              Pertumbuhan UMKM
            </h2>
            <span className="text-[12px] font-semibold text-emerald-600 tabular-nums">
              +{ov.newUmkmCount} baru
            </span>
          </div>

          <div className="mt-4 h-56 w-full">
            {umkmGrowthData.length === 0 ? (
              <EmptyDataState message="Belum ada data UMKM." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={umkmGrowthData}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid stroke="#F1F5F9" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    minTickGap={22}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <Tooltip content={<UmkmLineTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="cumulativeUmkm"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Performa Kategori (Multi-Color BarChart) */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-slate-900">
              GMV per Kategori
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('produk')}
              className="cursor-pointer text-[12px] font-semibold text-slate-500 hover:text-slate-900"
            >
              Semua produk &rsaquo;
            </button>
          </div>

          <div className="mt-4 h-56 w-full">
            {categoryData.length === 0 ? (
              <EmptyDataState message="Belum ada transaksi kategori." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData.slice(0, 6)}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                >
                  <CartesianGrid stroke="#F1F5F9" horizontal={false} />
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
                    width={96}
                    tick={{ fill: '#334155', fontSize: 12 }}
                  />
                  <Tooltip content={<CategoryTooltip />} />
                  <Bar
                    dataKey="gmv"
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                    cursor="pointer"
                    onClick={handleCategoryBarClick}
                  >
                    {categoryData.slice(0, 6).map((entry, idx) => (
                      <Cell
                        key={entry.id || entry.name}
                        fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
