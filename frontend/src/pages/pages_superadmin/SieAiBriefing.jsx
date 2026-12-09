import React from 'react';
import { formatDateTime, formatRupiah } from './sieUtils';

const PRIORITY_STYLES = {
  Tinggi: {
    bar: 'bg-rose-500',
    text: 'text-rose-600',
    bg: 'bg-rose-50',
  },
  Sedang: {
    bar: 'bg-amber-500',
    text: 'text-amber-600',
    bg: 'bg-amber-50',
  },
};

export default function SieAiBriefing({
  sieData,
  aiBriefing,
  aiLoading,
  aiError,
  onRefreshAiBriefing,
  onOpenDrilldown,
}) {
  const ov = sieData?.executiveOverview;
  const umkm = sieData?.umkmIntelligence;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-6 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Analisis AI Eksekutif
            </h1>
            {aiBriefing?.model && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {aiBriefing.source === 'gemini' ? aiBriefing.model : 'Analisis Lokal'}
              </span>
            )}
          </div>
          {aiBriefing?.generatedAt && (
            <p className="mt-0.5 text-[12px] text-slate-400 tabular-nums">
              Diperbarui {formatDateTime(aiBriefing.generatedAt)}
              {aiBriefing.cached ? ' • Cache' : ''}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={aiLoading}
          onClick={onRefreshAiBriefing}
          className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {aiLoading ? 'Menganalisis...' : 'Perbarui Analisis'}
        </button>
      </div>

      {/* Compact Metric Context Strip */}
      {ov && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
            <p className="text-[11px] font-medium text-slate-400">GMV Lunas</p>
            <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {formatRupiah(ov.totalGmv)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
            <p className="text-[11px] font-medium text-slate-400">Transaksi Lunas</p>
            <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {ov.paidOrdersCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
            <p className="text-[11px] font-medium text-slate-400">AOV</p>
            <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {ov.paidOrdersCount > 0 ? formatRupiah(ov.aov) : '-'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
            <p className="text-[11px] font-medium text-slate-400">Indeks Gini</p>
            <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {umkm?.equityAnalysis?.giniIndex ?? 'N/A'}
            </p>
          </div>
        </div>
      )}

      {/* Main AI Narrative + 3 Priorities */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6">
        {aiLoading && !aiBriefing ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 w-3/4 rounded bg-slate-100" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="h-28 rounded-lg bg-slate-100" />
              <div className="h-28 rounded-lg bg-slate-100" />
              <div className="h-28 rounded-lg bg-slate-100" />
            </div>
          </div>
        ) : aiError ? (
          <div className="flex items-center justify-between gap-3 py-4 text-body-3 text-rose-600">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={onRefreshAiBriefing}
              className="cursor-pointer font-semibold underline"
            >
              Coba Lagi
            </button>
          </div>
        ) : aiBriefing ? (
          <div className={aiLoading ? 'opacity-60 transition-opacity' : ''}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Ringkasan Kondisi Bisnis
            </p>
            <p className="mt-2.5 text-[15px] leading-7 text-slate-700 max-w-4xl">
              {aiBriefing.summary}
            </p>

            {Array.isArray(aiBriefing.priorities) && aiBriefing.priorities.length > 0 && (
              <div className="mt-7 border-t border-slate-100 pt-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  3 Prioritas Tindakan
                </p>
                <div className="mt-3.5 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {aiBriefing.priorities.map((item, idx) => {
                    const style =
                      PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Sedang;
                    return (
                      <div
                        key={`${item.title}-${idx}`}
                        className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4"
                      >
                        <div className={`absolute inset-x-0 top-0 h-1 ${style.bar}`} />
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${style.bg} ${style.text}`}
                          >
                            0{idx + 1} &middot; {item.priority}
                          </span>
                          {item.metricRef && (
                            <span className="truncate text-[11px] font-semibold text-slate-400 tabular-nums">
                              {item.metricRef}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2.5 text-[14px] font-bold text-slate-900 leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500">
                          {item.action}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {aiBriefing.source === 'fallback' && aiBriefing.fallbackReason && (
              <p className="mt-5 text-[11px] text-slate-400">
                Mode analisis lokal ({aiBriefing.fallbackReason}).
              </p>
            )}
          </div>
        ) : null}
      </div>

      {/* Temuan Rule-Based Ringkas + Drilldown */}
      {Array.isArray(sieData?.executiveInsights) &&
        sieData.executiveInsights.length > 0 && (
          <div className="rounded-xl border border-slate-200/80 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3.5">
              <h2 className="text-[13px] font-bold text-slate-900">
                Temuan Data Sumber
              </h2>
              <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                {sieData.executiveInsights.length} indikator
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {sieData.executiveInsights.map((ins) => (
                <div
                  key={ins.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-slate-800">
                      {ins.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-slate-400">
                      {ins.recommendation}
                    </p>
                  </div>
                  {ins.drilldown && (
                    <button
                      type="button"
                      onClick={() => onOpenDrilldown(ins.drilldown)}
                      className="cursor-pointer shrink-0 text-[12px] font-semibold text-blue-600 hover:underline"
                    >
                      Lihat data &rsaquo;
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
