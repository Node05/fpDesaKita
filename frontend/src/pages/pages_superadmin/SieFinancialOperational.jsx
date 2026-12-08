import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DataUnavailableNote,
  EmptyDataState,
  formatCompactRupiah,
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
} from './sieUtils';

const STATUS_COLORS = {
  paid: '#10B981',
  verifying: '#0062FF',
  pending: '#F59E0B',
  failed: '#EF4444',
  expired: '#94A3B8',
};

function FinancialTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{row.label}</p>
      <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
        {formatRupiah(row.amount)}
      </p>
      <p className="mt-0.5 text-[11px] text-neutral-400">{row.count} pesanan</p>
    </div>
  );
}

export default function SieFinancialOperational({
  data,
  mode = 'financial',
  busyOrderCode,
  onVerifyOrder,
}) {
  const { financialIntelligence: fi, operationalIntelligence: op } = data;
  const nonZeroStatus = fi.statusDistribution.filter((s) => s.count > 0);

  if (mode === 'financial') {
    return (
      <div className="space-y-6">
        {/* 1. RINGKASAN KEUANGAN (Mutually Exclusive) */}
        <section className="rounded-2xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-200 px-6 py-4">
            <h2 className="text-body-1 font-bold text-primary-500">
              Ringkasan Pembayaran &amp; Escrow
            </h2>
            <p className="text-body-3 text-neutral-400">
              Setiap pesanan hanya dihitung pada satu status agar tidak terjadi tumpang tindih
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-neutral-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <p className="text-body-3 text-neutral-400">Pembayaran Berhasil (Lunas)</p>
              <p className="mt-1.5 text-[22px] font-bold text-emerald-700 tabular-nums">
                {formatRupiah(fi.breakdown.paid.amount)}
              </p>
              <p className="mt-1 text-[12px] text-neutral-400">
                {fi.breakdown.paid.count} transaksi lunas
              </p>
            </div>

            <div className="p-5 sm:border-l sm:border-neutral-200 lg:border-l-0">
              <p className="text-body-3 text-neutral-400">Menunggu Verifikasi</p>
              <p className="mt-1.5 text-[22px] font-bold text-primary-500 tabular-nums">
                {formatRupiah(fi.breakdown.verifying.amount)}
              </p>
              <p className="mt-1 text-[12px] text-neutral-400">
                {fi.breakdown.verifying.count} transaksi
              </p>
            </div>

            <div className="p-5 sm:border-t sm:border-neutral-200 lg:border-t-0">
              <p className="text-body-3 text-neutral-400">Pembayaran Pending</p>
              <p className="mt-1.5 text-[22px] font-bold text-amber-700 tabular-nums">
                {formatRupiah(fi.breakdown.pending.amount)}
              </p>
              <p className="mt-1 text-[12px] text-neutral-400">
                {fi.breakdown.pending.count} transaksi
              </p>
            </div>

            <div className="p-5 sm:border-t sm:border-l sm:border-neutral-200 lg:border-t-0 lg:border-l-0">
              <p className="text-body-3 text-neutral-400">Gagal / Kedaluwarsa</p>
              <p className="mt-1.5 text-[22px] font-bold text-red-600 tabular-nums">
                {formatRupiah(fi.breakdown.failedTotal.amount)}
              </p>
              <p className="mt-1 text-[12px] text-neutral-400">
                {fi.breakdown.failedTotal.count} transaksi
              </p>
            </div>
          </div>

          {/* Escrow & Refund Row */}
          <div className="grid grid-cols-1 gap-4 border-t border-neutral-200 p-6 md:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 bg-neutral-100/50 p-4">
              <p className="text-body-3 font-semibold text-primary-500">
                Dana Escrow Ditahan
              </p>
              <p className="mt-1 text-body-1 font-bold text-primary-500 tabular-nums">
                {formatRupiah(fi.escrow.held.amount)}
              </p>
              <p className="mt-1 text-[12px] text-neutral-400">
                {fi.escrow.held.note}
              </p>
            </div>

            <DataUnavailableNote
              label="Dana Escrow Tersalurkan"
              reason={fi.escrow.disbursed.reason}
            />

            <DataUnavailableNote
              label="Total Refund"
              reason={fi.refund.reason}
            />
          </div>
        </section>

        {/* 2. VISUALISASI DISTRIBUSI STATUS PEMBAYARAN */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-body-1 font-bold text-primary-500">
              Nominal per Status Pembayaran
            </h2>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={fi.statusDistribution}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickFormatter={(v) => formatCompactRupiah(v)}
                  />
                  <Tooltip content={<FinancialTooltip />} />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={32}>
                    {fi.statusDistribution.map((entry) => (
                      <Cell key={entry.key} fill={STATUS_COLORS[entry.key] || '#0062FF'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-body-1 font-bold text-primary-500">
              Proporsi Jumlah Pesanan
            </h2>
            {nonZeroStatus.length === 0 ? (
              <EmptyDataState />
            ) : (
              <>
                <div className="mt-3 h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroStatus}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={76}
                        paddingAngle={2}
                      >
                        {nonZeroStatus.map((entry) => (
                          <Cell key={entry.key} fill={STATUS_COLORS[entry.key] || '#0062FF'} />
                        ))}
                      </Pie>
                      <Tooltip content={<FinancialTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 space-y-1.5 border-t border-neutral-200 pt-3">
                  {nonZeroStatus.map((s) => (
                    <div key={s.key} className="flex items-center justify-between text-[12px]">
                      <span className="inline-flex items-center gap-2 text-neutral-500">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: STATUS_COLORS[s.key] }}
                        />
                        {s.label}
                      </span>
                      <span className="font-semibold text-primary-500 tabular-nums">
                        {s.count} pesanan
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    );
  }

  // MODE: OPERATIONAL INTELLIGENCE
  return (
    <div className="space-y-6">
      {/* 1. KPI OPERASIONAL & WAKTU PENYELESAIAN */}
      <section className="rounded-2xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-body-1 font-bold text-primary-500">
            Monitoring Operasional &amp; SLA
          </h2>
        </div>

        <div className="grid grid-cols-2 divide-y divide-neutral-200 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">UMKM Menunggu Verifikasi</p>
            <p className="mt-1.5 text-[24px] font-bold text-primary-500 tabular-nums">
              {op.pendingUmkm.count}
            </p>
          </div>
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Pesanan Belum Diproses</p>
            <p className="mt-1.5 text-[24px] font-bold text-primary-400 tabular-nums">
              {op.unprocessedOrders.totalCount}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400">
              {op.unprocessedOrders.verifyingCount} verifikasi • {op.unprocessedOrders.pendingCount} pending
            </p>
          </div>
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Transaksi Bermasalah</p>
            <p className="mt-1.5 text-[24px] font-bold text-red-600 tabular-nums">
              {op.problematicOrders.count}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400">
              Gagal / kedaluwarsa di periode ini
            </p>
          </div>
          <div className="p-5">
            <p className="text-body-3 text-neutral-400">Escrow Belum Cair</p>
            <p className="mt-1.5 text-[20px] font-bold text-primary-500 tabular-nums">
              {formatRupiah(op.undisbursedEscrow.amount)}
            </p>
            <p className="mt-0.5 text-[12px] text-neutral-400">
              {op.undisbursedEscrow.count} transaksi lunas
            </p>
          </div>
        </div>

        {/* Timing Metrics from Timestamps */}
        <div className="grid grid-cols-1 gap-4 border-t border-neutral-200 bg-neutral-100/40 px-6 py-4 sm:grid-cols-2">
          <div>
            <p className="text-[12px] text-neutral-400">
              Rata-rata Waktu Verifikasi / Pelunasan Pesanan
            </p>
            <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
              {op.timingMetrics.avgOrderSettlementMinutes !== null
                ? `${op.timingMetrics.avgOrderSettlementMinutes} menit (${op.timingMetrics.settledSampleCount} sampel)`
                : 'Belum cukup data timestamp pelunasan di periode ini'}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-neutral-400">
              Rata-rata Waktu Verifikasi UMKM
            </p>
            <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
              {op.timingMetrics.avgUmkmVerificationHours !== null
                ? `${op.timingMetrics.avgUmkmVerificationHours} jam (${op.timingMetrics.verifiedUmkmSampleCount} sampel)`
                : 'Belum ada timestamp verified_at pada tabel umkm'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. ANTREAN PESANAN BELUM DIPROSES (Verifikasi Live) */}
      <section className="rounded-2xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-body-1 font-bold text-primary-500">
            Antrean Pesanan Belum Diproses ({op.unprocessedOrders.totalCount})
          </h2>
          <p className="text-body-3 text-neutral-400">
            Admin dapat langsung memverifikasi pembayaran manual dari antrean ini
          </p>
        </div>

        {op.unprocessedOrders.items.length === 0 ? (
          <EmptyDataState message="Tidak ada antrean pesanan yang menunggu diproses." />
        ) : (
          <div className="divide-y divide-neutral-200">
            {op.unprocessedOrders.items.map((order) => {
              const meta =
                ORDER_STATUS_META[order.payment_status] || ORDER_STATUS_META.pending;
              return (
                <div
                  key={order.order_code}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-neutral-400">
                      <span className="font-semibold text-neutral-500">
                        {order.order_code}
                      </span>
                      <span>•</span>
                      <span>{formatDateTime(order.created_at)}</span>
                      <span>•</span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${meta.textClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-body-2 font-semibold text-primary-500">
                      {order.recipient_name}
                      {order.recipient_phone ? ` (${order.recipient_phone})` : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                    <p className="text-body-2 font-bold text-primary-500 tabular-nums">
                      {formatRupiah(order.total_amount)}
                    </p>
                    <button
                      type="button"
                      disabled={busyOrderCode === order.order_code}
                      onClick={() => onVerifyOrder(order.order_code)}
                      className="cursor-pointer rounded-lg bg-primary-400 px-3.5 py-1.5 text-body-3 font-semibold text-white transition-colors hover:bg-primary-500 disabled:opacity-50"
                    >
                      {busyOrderCode === order.order_code
                        ? 'Memproses...'
                        : 'Verifikasi Lunas'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. UMKM MENUNGGU VERIFIKASI & TRANSAKSI BERMASALAH */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-neutral-200 bg-white lg:col-span-6">
          <div className="border-b border-neutral-200 px-6 py-4">
            <h2 className="text-body-1 font-bold text-primary-500">
              UMKM Menunggu Verifikasi ({op.pendingUmkm.count})
            </h2>
          </div>
          {op.pendingUmkm.items.length === 0 ? (
            <EmptyDataState message="Tidak ada pendaftaran UMKM berstatus pending." />
          ) : (
            <div className="divide-y divide-neutral-200">
              {op.pendingUmkm.items.map((u) => (
                <div key={u.id} className="px-6 py-3.5">
                  <p className="text-body-2 font-semibold text-primary-500">{u.name}</p>
                  <p className="text-body-3 text-neutral-400">
                    {u.village}
                    {u.district ? `, ${u.district}` : ''} • Daftar {formatDateTime(u.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white lg:col-span-6">
          <div className="border-b border-neutral-200 px-6 py-4">
            <h2 className="text-body-1 font-bold text-primary-500">
              Transaksi Bermasalah ({op.problematicOrders.count})
            </h2>
          </div>
          {op.problematicOrders.items.length === 0 ? (
            <EmptyDataState message="Tidak ada transaksi gagal atau kedaluwarsa di periode ini." />
          ) : (
            <div className="divide-y divide-neutral-200">
              {op.problematicOrders.items.map((o) => {
                const meta =
                  ORDER_STATUS_META[o.payment_status] || ORDER_STATUS_META.failed;
                return (
                  <div
                    key={o.order_code}
                    className="flex items-center justify-between gap-3 px-6 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-body-3 font-semibold text-primary-500">
                        {o.order_code} • {o.recipient_name}
                      </p>
                      <p className={`text-[12px] font-medium ${meta.textClass}`}>
                        {meta.label} • {formatDateTime(o.created_at)}
                      </p>
                    </div>
                    <p className="shrink-0 text-body-3 font-bold text-neutral-500 tabular-nums">
                      {formatRupiah(o.total_amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
