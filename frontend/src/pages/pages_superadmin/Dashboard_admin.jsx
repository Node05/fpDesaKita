import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoDesaKitaAdmin from '../../assets/desakita-admin.png';
import supportIcon from '../../assets/support.png';
import {
  clearAuthSession,
  getAdminSie,
  getAdminSieAiBriefing,
  getCurrentUser,
  getStoredUser,
  verifyOrderPayment,
} from '../../services/api';
import SieExecutiveOverview from './SieExecutiveOverview';
import SieAiBriefing from './SieAiBriefing';
import SieUmkmIntelligence from './SieUmkmIntelligence';
import SieProductIntelligence from './SieProductIntelligence';
import SieFinancialOperational from './SieFinancialOperational';
import SieDrilldownModal from './SieDrilldownModal';
import { exportSieToExcel, exportSieToPdf } from './sieExport';
import { formatDateTime } from './sieUtils';

const NAV_GROUPS = [
  {
    group: 'Eksekutif',
    items: [
      { id: 'overview', label: 'Ringkasan' },
      { id: 'ai', label: 'Analisis AI' },
    ],
  },
  {
    group: 'Intelijen Data',
    items: [
      { id: 'umkm', label: 'UMKM' },
      { id: 'produk', label: 'Produk' },
    ],
  },
  {
    group: 'Keuangan & Operasional',
    items: [
      { id: 'keuangan', label: 'Keuangan & Escrow' },
      { id: 'operasional', label: 'Operasional' },
    ],
  },
];

const PERIOD_PRESETS = [
  { id: '7d', label: '7 Hari' },
  { id: '30d', label: '30 Hari' },
  { id: '1y', label: '1 Tahun' },
];

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('overview');
  const [user, setUser] = useState(() => getStoredUser());

  const [period, setPeriod] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ period: '30d' });

  const [sieData, setSieData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aiBriefing, setAiBriefing] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [busyOrderCode, setBusyOrderCode] = useState('');
  const [exporting, setExporting] = useState('');
  const [drilldown, setDrilldown] = useState(null);

  const fetchSie = useCallback(async (filterParams) => {
    setLoading(true);
    setError('');
    try {
      const [meRes, sieRes] = await Promise.allSettled([
        getCurrentUser(),
        getAdminSie(filterParams),
      ]);

      if (meRes.status === 'fulfilled' && meRes.value?.user) {
        setUser(meRes.value.user);
      }
      if (sieRes.status === 'fulfilled') {
        setSieData(sieRes.value);
      } else {
        throw sieRes.reason || new Error('Gagal memuat data Sistem Informasi Eksekutif.');
      }
    } catch (err) {
      if (err?.data?.adminMfaRequired || err?.status === 401) {
        clearAuthSession();
        navigate('/admin/login', {
          replace: true,
          state: {
            infoMessage:
              err.message || 'Sesi admin berakhir. Silakan verifikasi ulang melalui Portal Admin.',
          },
        });
        return;
      }
      setError(err.message || 'Gagal memuat data Sistem Informasi Eksekutif.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const fetchAiBriefing = useCallback(async (filterParams, forceRefresh = false) => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await getAdminSieAiBriefing({
        ...filterParams,
        forceRefresh,
      });
      setAiBriefing(res);
    } catch (err) {
      setAiError(err.message || 'Gagal menyusun Ringkasan Eksekutif AI.');
    } finally {
      setAiLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSie(appliedFilter);
    fetchAiBriefing(appliedFilter, false);
  }, [appliedFilter, fetchSie, fetchAiBriefing]);

  const handleSelectPeriod = (nextPeriod) => {
    setPeriod(nextPeriod);
    setCustomStart('');
    setCustomEnd('');
    setAppliedFilter({ period: nextPeriod });
  };

  const handleApplyCustomDate = (e) => {
    e.preventDefault();
    if (!customStart || !customEnd) return;
    if (customStart > customEnd) {
      setError('Tanggal mulai tidak boleh lebih besar dari tanggal akhir.');
      return;
    }
    setPeriod('custom');
    setAppliedFilter({ startDate: customStart, endDate: customEnd });
  };

  const handleVerifyOrder = async (orderCode) => {
    setBusyOrderCode(orderCode);
    setError('');
    try {
      await verifyOrderPayment(orderCode);
      await fetchSie(appliedFilter);
      if (drilldown) {
        setDrilldown((prev) => (prev ? { ...prev, _refresh: Date.now() } : null));
      }
    } catch (err) {
      setError(err.message || 'Gagal memverifikasi pembayaran.');
    } finally {
      setBusyOrderCode('');
    }
  };

  const handleExportExcel = async () => {
    if (!sieData) return;
    setExporting('xlsx');
    try {
      await exportSieToExcel(sieData, appliedFilter);
    } finally {
      setExporting('');
    }
  };

  const handleExportPdf = async () => {
    if (!sieData) return;
    setExporting('pdf');
    try {
      await exportSieToPdf(sieData, appliedFilter, aiBriefing);
    } finally {
      setExporting('');
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/admin/login', { replace: true });
  };

  const verifyingQueueCount =
    sieData?.operationalIntelligence?.unprocessedOrders?.verifyingCount || 0;

  return (
    <div className="min-h-screen bg-[#FAFBFD] font-primary text-slate-800 flex flex-col">
      {/* Top Navbar Admin — Clean Putih Profesional Full-Width */}
      <header className="w-full bg-white border-b border-slate-200/80 sticky top-0 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/dashboard_admin" className="inline-flex items-center shrink-0">
              <img
                src={logoDesaKitaAdmin}
                alt="DesaKita Admin"
                className="h-9 md:h-10 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
            <span className="hidden sm:inline-block text-body-3 font-medium text-slate-500">
              Sistem Informasi Eksekutif
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline-block text-body-3 text-slate-500">
              {user?.name || 'Admin DesaKita'}
            </span>
            <Link
              to="/beranda"
              className="text-body-3 font-semibold text-slate-700 hover:text-blue-600 transition-colors"
            >
              Katalog
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer text-body-3 font-semibold text-rose-600 hover:text-rose-700 transition-colors"
            >
              Keluar
            </button>
            <Link
              to="/cara-belanja"
              title="Pusat Bantuan DesaKita Care"
              aria-label="Pusat Bantuan DesaKita Care"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <img
                src={supportIcon}
                alt="DesaKita Care"
                className="h-5 w-5 object-contain"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Width Left Sidebar + Main Workspace */}
      <div className="w-full flex-1 flex flex-col md:flex-row">
        {/* Flat White Left Sidebar */}
        <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-slate-200/80 bg-white px-4 py-5">
          <nav className="space-y-5">
            {NAV_GROUPS.map((section) => (
              <div key={section.group}>
                <p className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  {section.group}
                </p>
                <ul className="mt-1.5 space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = activeNav === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setActiveNav(item.id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-body-3 transition-colors ${
                            isActive
                              ? 'bg-primary-100/25 font-bold text-primary-500'
                              : 'font-medium text-neutral-500 hover:bg-neutral-100'
                          }`}
                        >
                          <span>{item.label}</span>
                          {item.id === 'operasional' && verifyingQueueCount > 0 && (
                            <span className="font-bold text-primary-400 tabular-nums">
                              {verifyingQueueCount}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-6 border-t border-neutral-200 px-2.5 pt-4">
            <p className="text-[11px] text-neutral-400">Pembaruan terakhir</p>
            <p className="mt-0.5 text-[12px] font-semibold text-neutral-500 tabular-nums">
              {sieData?.meta?.generatedAt
                ? formatDateTime(sieData.meta.generatedAt)
                : '-'}
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => fetchSie(appliedFilter)}
              className="mt-2 cursor-pointer text-[12px] font-semibold text-primary-400 hover:underline disabled:opacity-50"
            >
              {loading ? 'Memperbarui...' : 'Perbarui data'}
            </button>
          </div>
        </aside>

        {/* Main Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-5">
          {/* Compact Filter & Export Bar */}
          <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Period Presets */}
              <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5 text-[12px]">
                {PERIOD_PRESETS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectPeriod(opt.id)}
                    className={`cursor-pointer rounded px-3 py-1 font-semibold transition-colors ${
                      period === opt.id
                        ? 'bg-white text-primary-500 shadow-xs'
                        : 'text-neutral-400 hover:text-neutral-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Custom Date Range */}
              <form
                onSubmit={handleApplyCustomDate}
                className="flex flex-wrap items-center gap-1.5 text-[12px]"
              >
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-[12px] text-neutral-500 outline-none focus:border-primary-400"
                />
                <span className="text-neutral-400">–</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-[12px] text-neutral-500 outline-none focus:border-primary-400"
                />
                <button
                  type="submit"
                  disabled={!customStart || !customEnd || loading}
                  className="cursor-pointer rounded-md bg-primary-400 px-2.5 py-1 font-semibold text-white hover:bg-primary-500 disabled:opacity-40"
                >
                  Filter
                </button>
              </form>
            </div>

            {/* Export Excel & PDF */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!sieData || exporting !== ''}
                onClick={handleExportExcel}
                className="cursor-pointer rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-primary-500 transition-colors hover:bg-neutral-100 disabled:opacity-50"
              >
                {exporting === 'xlsx' ? 'Menyiapkan...' : 'Export Excel (.xlsx)'}
              </button>
              <button
                type="button"
                disabled={!sieData || exporting !== ''}
                onClick={handleExportPdf}
                className="cursor-pointer rounded-md bg-primary-500 px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-primary-400 disabled:opacity-50"
              >
                {exporting === 'pdf' ? 'Menyiapkan...' : 'Export PDF (.pdf)'}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-body-3 font-medium text-red-700">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => fetchSie(appliedFilter)}
                className="cursor-pointer font-bold underline"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && !sieData ? (
            <div className="space-y-4">
              <div className="h-36 animate-pulse rounded-lg border border-neutral-200 bg-white p-6" />
              <div className="h-64 animate-pulse rounded-lg border border-neutral-200 bg-white p-6" />
            </div>
          ) : sieData ? (
            <div className={loading ? 'opacity-60 transition-opacity' : ''}>
              {activeNav === 'overview' && (
                <SieExecutiveOverview
                  data={sieData}
                  onNavigateTab={setActiveNav}
                  onOpenDrilldown={setDrilldown}
                />
              )}
              {activeNav === 'ai' && (
                <SieAiBriefing
                  sieData={sieData}
                  aiBriefing={aiBriefing}
                  aiLoading={aiLoading}
                  aiError={aiError}
                  onRefreshAiBriefing={() => fetchAiBriefing(appliedFilter, true)}
                  onOpenDrilldown={setDrilldown}
                />
              )}
              {activeNav === 'umkm' && <SieUmkmIntelligence data={sieData} />}
              {activeNav === 'produk' && <SieProductIntelligence data={sieData} />}
              {activeNav === 'keuangan' && (
                <SieFinancialOperational
                  data={sieData}
                  mode="financial"
                  busyOrderCode={busyOrderCode}
                  onVerifyOrder={handleVerifyOrder}
                />
              )}
              {activeNav === 'operasional' && (
                <SieFinancialOperational
                  data={sieData}
                  mode="operational"
                  busyOrderCode={busyOrderCode}
                  onVerifyOrder={handleVerifyOrder}
                />
              )}
            </div>
          ) : null}
        </main>
      </div>

      {/* Drill-Down Modal */}
      <SieDrilldownModal
        config={drilldown}
        appliedFilter={appliedFilter}
        busyOrderCode={busyOrderCode}
        onVerifyOrder={handleVerifyOrder}
        onClose={() => setDrilldown(null)}
      />
    </div>
  );
}
