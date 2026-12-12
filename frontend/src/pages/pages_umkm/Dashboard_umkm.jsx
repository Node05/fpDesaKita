import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Navbar from '../../components/layout/Navbar';
import SidebarUmkm from '../../components/layout/SidebarUmkm';
import {
  getCurrentUser,
  getSellerDashboard,
  getStoredUser,
  requestEscrowWithdraw,
  updateMyUmkmStore,
  updateSellerOrderStatus,
} from '../../services/api';

const Icons = {
  Plus: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Clock: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Printer: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  ),
  HelpCircle: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  MapPin: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Truck: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  ),
  ArrowRight: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  TrendingUp: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  ShoppingBag: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  ),
  Box: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  ShieldCheck: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  X: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
};

const FULFILLMENT_META = {
  perlu_diproses: {
    label: 'Perlu Diproses',
    next: 'siap_kirim',
    nextLabel: 'Proses & Siapkan',
    badgeClass: 'bg-amber-50 text-amber-700',
    btnClass: 'bg-[#082567] text-white hover:bg-[#0D358C]',
  },
  siap_kirim: {
    label: 'Siap Kirim',
    next: 'dikirim',
    nextLabel: 'Serahkan ke Kurir',
    badgeClass: 'bg-blue-50 text-[#2563EB]',
    btnClass: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]',
  },
  dikirim: {
    label: 'Dikirim',
    next: 'selesai',
    nextLabel: 'Tandai Selesai',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    btnClass: 'bg-emerald-600 text-white hover:bg-emerald-700',
  },
  selesai: {
    label: 'Selesai',
    next: null,
    nextLabel: 'Selesai',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    btnClass: 'bg-slate-100 text-slate-500 cursor-default',
  },
};

function formatRupiah(value) {
  return `Rp ${Math.round(Number(value) || 0).toLocaleString('id-ID')}`;
}

function formatAxisCompact(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')}jt`;
  if (value >= 1000) return `${Math.round(value / 1000)}rb`;
  return String(value);
}

function formatRelativeTime(iso) {
  if (!iso) return '-';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SalesTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-[12px] font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-[14px] font-bold text-[#082567] tabular-nums">
        {formatRupiah(point.revenue)}
      </p>
      <p className="text-[12px] text-slate-500">{point.orders} pesanan lunas</p>
    </div>
  );
}

export default function DashboardUmkmPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [user, setUser] = useState(() => getStoredUser());
  const [period, setPeriod] = useState('7d');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noStore, setNoStore] = useState(false);
  const [error, setError] = useState('');

  const [orderFilter, setOrderFilter] = useState('all');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [togglingStore, setTogglingStore] = useState(false);
  const [pickupConfirmed, setPickupConfirmed] = useState(false);

  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawBank, setWithdrawBank] = useState('');
  const [withdrawAccount, setWithdrawAccount] = useState('');
  const [withdrawHolder, setWithdrawHolder] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawError, setWithdrawError] = useState('');

  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const fetchDashboard = useCallback(async (selectedPeriod) => {
    setLoading(true);
    setError('');
    setNoStore(false);
    try {
      const [userRes, dashRes] = await Promise.allSettled([
        getCurrentUser(),
        getSellerDashboard(selectedPeriod),
      ]);

      if (userRes.status === 'fulfilled' && userRes.value?.user) {
        setUser(userRes.value.user);
      }

      if (dashRes.status === 'fulfilled') {
        setDashboard(dashRes.value);
      } else {
        const msg = dashRes.reason?.message || 'Gagal memuat dashboard toko.';
        if (dashRes.reason?.status === 404 || msg.toLowerCase().includes('belum terdaftar')) {
          setNoStore(true);
        } else {
          setError(msg);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(period);
  }, [fetchDashboard, period]);

  const store = dashboard?.store || null;
  const kpi = dashboard?.kpi || {};
  const salesTrend = dashboard?.salesTrend || [];
  const topProducts = dashboard?.topProducts || [];
  const orders = dashboard?.orders || [];
  const payouts = dashboard?.payouts || [];

  const periodSummary = useMemo(() => {
    const totalRevenue = salesTrend.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
    const totalOrders = salesTrend.reduce((sum, item) => sum + Number(item.orders || 0), 0);
    return {
      totalRevenue,
      totalOrders,
      avgOrder: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    };
  }, [salesTrend]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => (o.fulfillment_status || 'perlu_diproses') === orderFilter);
  }, [orders, orderFilter]);

  const handleToggleStoreOpen = async () => {
    if (!store || togglingStore) return;
    setTogglingStore(true);
    try {
      const nextOpen = !store.is_open;
      const res = await updateMyUmkmStore({ is_open: nextOpen });
      setDashboard((prev) =>
        prev ? { ...prev, store: { ...prev.store, ...res.store, is_open: nextOpen } } : prev
      );
      showToast(nextOpen ? 'Status toko diubah ke Buka.' : 'Status toko diubah ke Tutup Sementara.');
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status toko.');
    } finally {
      setTogglingStore(false);
    }
  };

  const handleAdvanceOrder = async (order) => {
    const current = order.fulfillment_status || 'perlu_diproses';
    const meta = FULFILLMENT_META[current];
    if (!meta?.next || updatingOrderId === order.id) return;

    setUpdatingOrderId(order.id);
    try {
      await updateSellerOrderStatus(order.id, meta.next);
      showToast(`Pesanan ${order.order_code} diperbarui menjadi ${FULFILLMENT_META[meta.next].label}.`);
      await fetchDashboard(period);
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status pesanan.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const openWithdrawModal = () => {
    setWithdrawError('');
    setWithdrawAmount(String(Math.round(kpi.escrowAvailable || 0)));
    setWithdrawBank(store?.bank_name || 'Bank BRI');
    setWithdrawAccount(store?.bank_account_number || '');
    setWithdrawHolder(store?.bank_account_holder || store?.name || '');
    setWithdrawModalOpen(true);
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    setWithdrawError('');
    const numAmount = Number(withdrawAmount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setWithdrawError('Masukkan nominal pencairan yang valid.');
      return;
    }
    if (!withdrawAccount.trim()) {
      setWithdrawError('Nomor rekening tujuan wajib diisi.');
      return;
    }

    setWithdrawLoading(true);
    try {
      const res = await requestEscrowWithdraw({
        amount: numAmount,
        bank_name: withdrawBank.trim(),
        bank_account_number: withdrawAccount.trim(),
        bank_account_holder: withdrawHolder.trim(),
      });
      setWithdrawModalOpen(false);
      showToast(`Pencairan ${formatRupiah(res.payout?.amount || numAmount)} berhasil dicatat.`);
      await fetchDashboard(period);
    } catch (err) {
      setWithdrawError(err.message || 'Gagal memproses pencairan saldo.');
    } finally {
      setWithdrawLoading(false);
    }
  };

  const sellerName = user?.name || user?.full_name || 'Mitra UMKM';
  const initials = sellerName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const quickActions = [
    {
      id: 'tambah-produk',
      label: 'Tambah Produk',
      desc: 'Atur stok & harga',
      icon: Icons.Plus,
      onClick: () => navigate('/kelolaproduk'),
    },
    {
      id: 'kelola-toko',
      label: 'Kelola Toko',
      desc: 'Profil & rekening pencairan',
      icon: Icons.Clock,
      onClick: () => navigate('/kelolatoko'),
    },
    {
      id: 'pesanan-masuk',
      label: 'Pesanan Masuk',
      desc: `${kpi.pendingOrdersCount || 0} perlu diproses`,
      icon: Icons.Printer,
      onClick: () => navigate('/dashboard_umkm?tab=pesanan'),
    },
    {
      id: 'bantuan',
      label: 'Chat Pembeli',
      desc: 'Buka kotak pesan toko',
      icon: Icons.HelpCircle,
      onClick: () => navigate('/chat'),
    },
  ];

  const renderOrderList = (list, compact = false) => {
    if (list.length === 0) {
      return (
        <div className="py-10 text-center">
          <p className="text-[14px] font-medium text-slate-600">Belum ada pesanan pada kategori ini.</p>
          <p className="mt-1 text-[12px] text-slate-400">
            Pesanan yang sudah dibayar pembeli akan muncul otomatis di sini.
          </p>
        </div>
      );
    }

    return (
      <div className="divide-y divide-slate-100">
        {list.map((order) => {
          const statusKey = order.fulfillment_status || 'perlu_diproses';
          const meta = FULFILLMENT_META[statusKey] || FULFILLMENT_META.perlu_diproses;
          const firstItem = order.items?.[0];
          const extraCount = (order.items?.length || 1) - 1;
          const itemTitle = firstItem
            ? `${firstItem.product_name} × ${firstItem.quantity}${extraCount > 0 ? ` (+${extraCount} produk lain)` : ''}`
            : order.order_code;

          return (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                {firstItem?.image ? (
                  <img
                    src={firstItem.image}
                    alt={firstItem.product_name}
                    className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                    <Icons.Box className="h-5 w-5" />
                  </div>
                )}

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="font-semibold text-[#2563EB]">{order.order_code}</span>
                    <span className="text-slate-400">• {formatRelativeTime(order.created_at)}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-[14px] font-semibold text-slate-800">{itemTitle}</p>
                  <p className="flex items-start gap-1 text-[12px] text-slate-500">
                    <Icons.MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className={compact ? 'line-clamp-1' : ''}>
                      {order.recipient_name} • {order.shipping_address} ({order.shipping_method || 'Reguler'})
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                <span className="text-[14px] font-bold text-[#082567] tabular-nums whitespace-nowrap">
                  {formatRupiah(order.store_subtotal)}
                </span>
                <button
                  type="button"
                  disabled={!meta.next || updatingOrderId === order.id}
                  onClick={() => handleAdvanceOrder(order)}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap disabled:opacity-60 ${meta.btnClass} ${meta.next ? 'cursor-pointer' : ''}`}
                >
                  {updatingOrderId === order.id ? 'Menyimpan...' : meta.nextLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-primary text-slate-700">
      <Navbar />

      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#082567] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg">
          {toastMessage}
        </div>
      )}

      <div className="mx-auto flex max-w-[1380px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:gap-7 lg:px-8">
        <SidebarUmkm />

        <main className="min-w-0 flex-1 space-y-6">
          {loading ? (
            <div className="space-y-5">
              <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                ))}
              </div>
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
          ) : noStore ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h1 className="text-[20px] font-bold text-[#082567]">Anda Belum Memiliki Toko UMKM</h1>
              <p className="mx-auto mt-2 max-w-md text-[14px] text-slate-500">
                Daftarkan toko UMKM Anda terlebih dahulu untuk mulai menjual produk dan memantau penjualan secara real-time.
              </p>
              <Link
                to="/buka-toko"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#082567] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D358C]"
              >
                Buka Toko Sekarang
                <Icons.ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-[14px] font-semibold text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => fetchDashboard(period)}
                className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <>
              {/* Header Toko */}
              <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center sm:px-6">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#082567] text-[15px] font-bold text-white">
                    {initials || 'UM'}
                  </div>
                  <div className="min-w-0">
                    <h1 className="truncate text-[20px] font-bold tracking-tight text-[#082567] sm:text-[22px]">
                      Selamat datang kembali, {sellerName}
                    </h1>
                    <p className="mt-0.5 truncate text-[13px] text-slate-500">
                      <span className="font-semibold text-slate-700">{store?.name}</span>
                      <span className="mx-2 text-slate-300">•</span>
                      <span>{store?.village || 'DesaKita'}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={togglingStore}
                  onClick={handleToggleStoreOpen}
                  className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                    store?.is_open
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      store?.is_open ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {store?.is_open ? 'Toko Buka' : 'Toko Tutup'}
                </button>
              </header>

              {/* TAB: PESANAN MASUK */}
              {activeTab === 'pesanan' && (
                <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
                  <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-[17px] font-bold text-[#082567]">Semua Pesanan Masuk</h2>
                      <p className="text-[13px] text-slate-500">
                        {orders.length} transaksi lunas tercatat di toko Anda
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: 'all', label: 'Semua' },
                        { id: 'perlu_diproses', label: 'Perlu Diproses' },
                        { id: 'siap_kirim', label: 'Siap Kirim' },
                        { id: 'dikirim', label: 'Dikirim' },
                        { id: 'selesai', label: 'Selesai' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setOrderFilter(f.id)}
                          className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                            orderFilter === f.id
                              ? 'bg-[#082567] text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {renderOrderList(filteredOrders, false)}
                </section>
              )}

              {/* TAB: SALDO & ESCROW */}
              {activeTab === 'saldo' && (
                <div className="space-y-6">
                  <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                      <p className="text-[13px] text-slate-500">Saldo Escrow Siap Cair</p>
                      <p className="mt-2 text-[24px] font-bold text-[#082567] tabular-nums">
                        {formatRupiah(kpi.escrowAvailable)}
                      </p>
                      <button
                        type="button"
                        disabled={(kpi.escrowAvailable || 0) <= 0}
                        onClick={openWithdrawModal}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#082567] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#0D358C] disabled:opacity-50 cursor-pointer"
                      >
                        Tarik Saldo Sekarang
                        <Icons.ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                      <p className="text-[13px] text-slate-500">Total Pendapatan Escrow</p>
                      <p className="mt-2 text-[24px] font-bold text-slate-800 tabular-nums">
                        {formatRupiah(kpi.escrowTotalEarned)}
                      </p>
                      <p className="mt-2 text-[12px] text-slate-500">
                        Akumulasi dari seluruh pesanan lunas
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                      <p className="text-[13px] text-slate-500">Total Sudah Dicairkan</p>
                      <p className="mt-2 text-[24px] font-bold text-emerald-700 tabular-nums">
                        {formatRupiah(kpi.escrowTotalWithdrawn)}
                      </p>
                      <p className="mt-2 text-[12px] text-slate-500">
                        Rekening utama: {store?.bank_name || '-'} {store?.bank_account_number || ''}
                      </p>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
                    <h2 className="mb-4 text-[16px] font-bold text-[#082567]">
                      Riwayat Pencairan Escrow
                    </h2>
                    {payouts.length === 0 ? (
                      <p className="py-8 text-center text-[13px] text-slate-400">
                        Belum ada riwayat pencairan saldo escrow.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-slate-100 text-[12px] text-slate-400">
                              <th className="pb-3 font-medium">Referensi</th>
                              <th className="pb-3 font-medium">Tanggal</th>
                              <th className="pb-3 font-medium">Rekening Tujuan</th>
                              <th className="pb-3 font-medium text-right">Nominal</th>
                              <th className="pb-3 font-medium text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {payouts.map((p) => (
                              <tr key={p.id}>
                                <td className="py-3.5 font-mono text-[12px] font-semibold text-[#082567]">
                                  {p.reference_code}
                                </td>
                                <td className="py-3.5 text-slate-500">{formatDateTime(p.created_at)}</td>
                                <td className="py-3.5 text-slate-700">
                                  {p.bank_name} • {p.bank_account_number} ({p.bank_account_holder})
                                </td>
                                <td className="py-3.5 text-right font-bold text-[#082567] tabular-nums">
                                  {formatRupiah(p.amount)}
                                </td>
                                <td className="py-3.5 text-right">
                                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    {p.status === 'completed' ? 'Berhasil' : p.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* TAB: DASHBOARD UTAMA */}
              {activeTab !== 'pesanan' && activeTab !== 'saldo' && (
                <>
                  {/* 4 KPI Cards Sejajar & Interaktif */}
                  <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => setPeriod((p) => (p === '7d' ? '30d' : '7d'))}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-all hover:border-blue-300 hover:shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <p className="text-[13px] font-medium text-slate-500">Pendapatan Bulan Ini</p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                          <Icons.TrendingUp className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-[22px] font-bold tracking-tight text-[#082567] tabular-nums">
                        {formatRupiah(kpi.revenueThisMonth)}
                      </p>
                      <p className="mt-2 text-[12px] font-medium text-emerald-600">
                        {kpi.revenueGrowthPct >= 0 ? '+' : ''}
                        {kpi.revenueGrowthPct || 0}% dibanding bulan lalu
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/dashboard_umkm?tab=pesanan')}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-all hover:border-amber-300 hover:shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <p className="text-[13px] font-medium text-slate-500">Pesanan Perlu Diproses</p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                          <Icons.ShoppingBag className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-[22px] font-bold tracking-tight text-[#082567] tabular-nums">
                        {kpi.pendingOrdersCount || 0} pesanan
                      </p>
                      <p className="mt-2 text-[12px] text-slate-500">
                        {kpi.readyToShipCount || 0} siap kirim • {kpi.completedOrdersCount || 0} selesai
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/kelolaproduk')}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition-all hover:border-indigo-300 hover:shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <p className="text-[13px] font-medium text-slate-500">Produk Aktif</p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <Icons.Box className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-[22px] font-bold tracking-tight text-[#082567] tabular-nums">
                        {kpi.activeProductsCount || 0} produk
                      </p>
                      <p className="mt-2 text-[12px] text-slate-500">
                        {kpi.lowStockProductsCount > 0
                          ? `${kpi.lowStockProductsCount} stok menipis`
                          : 'Semua stok dalam kondisi aman'}
                      </p>
                    </button>

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => navigate('/dashboard_umkm?tab=saldo')}
                      onKeyDown={(e) => e.key === 'Enter' && navigate('/dashboard_umkm?tab=saldo')}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:border-emerald-300 hover:shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-medium text-slate-500">Saldo Escrow Siap Cair</p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                          <Icons.ShieldCheck className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-[22px] font-bold tracking-tight text-[#082567] tabular-nums">
                        {formatRupiah(kpi.escrowAvailable)}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[12px] text-slate-500">Terverifikasi escrow</span>
                        <button
                          type="button"
                          disabled={(kpi.escrowAvailable || 0) <= 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            openWithdrawModal();
                          }}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2563EB] transition-colors hover:text-[#082567] disabled:opacity-40 cursor-pointer"
                        >
                          Tarik Saldo
                          <Icons.ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Grafik Penjualan + Produk Terlaris */}
                  <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-8">
                      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <h2 className="text-[16px] font-bold text-[#082567]">
                            Tren Penjualan Toko
                          </h2>
                          <p className="mt-0.5 text-[13px] text-slate-500">
                            Total {formatRupiah(periodSummary.totalRevenue)} • {periodSummary.totalOrders} pesanan lunas
                          </p>
                        </div>

                        <div className="inline-flex w-fit rounded-xl border border-slate-200 bg-slate-50 p-1">
                          {[
                            { id: '7d', label: '7 Hari' },
                            { id: '30d', label: '30 Hari' },
                          ].map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setPeriod(tab.id)}
                              className={`rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                                period === tab.id
                                  ? 'bg-white text-[#082567] shadow-xs'
                                  : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={salesTrend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                            <defs>
                              <linearGradient id="umkmRevenueFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                            <XAxis
                              dataKey="label"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#64748B', fontSize: 12 }}
                              dy={8}
                              interval={period === '30d' ? 4 : 0}
                            />
                            <YAxis
                              axisLine={false}
                              tickLine={false}
                              tickFormatter={formatAxisCompact}
                              tick={{ fill: '#64748B', fontSize: 12 }}
                            />
                            <Tooltip content={<SalesTooltip />} />
                            <Area
                              type="monotone"
                              dataKey="revenue"
                              stroke="#2563EB"
                              strokeWidth={2.5}
                              fill="url(#umkmRevenueFill)"
                              activeDot={{ r: 5, fill: '#082567', stroke: '#FFFFFF', strokeWidth: 2 }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Produk Terlaris */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-4">
                      <div>
                        <h2 className="text-[16px] font-bold text-[#082567]">Produk Terlaris</h2>
                        <p className="mt-0.5 text-[13px] text-slate-500">
                          Berdasarkan penjualan aktual di database
                        </p>

                        {topProducts.length === 0 ? (
                          <p className="mt-6 text-[13px] text-slate-400">
                            Belum ada produk terdaftar di toko ini.
                          </p>
                        ) : (
                          <div className="mt-5 space-y-3">
                            {topProducts.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => navigate('/kelolaproduk')}
                                className="block w-full space-y-1.5 rounded-xl p-1.5 -mx-1.5 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="flex items-center justify-between gap-2 text-[13px]">
                                  <span className="truncate font-medium text-slate-700">
                                    {item.name}
                                  </span>
                                  <span className="shrink-0 font-semibold text-[#082567] tabular-nums">
                                    {item.sold} terjual
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-[#2563EB]"
                                    style={{ width: `${Math.max(item.share, item.sold > 0 ? 8 : 0)}%` }}
                                  />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[12px]">
                        <span className="text-slate-500">Rata-rata nilai pesanan</span>
                        <span className="font-bold text-[#082567] tabular-nums">
                          {formatRupiah(periodSummary.avgOrder)}
                        </span>
                      </div>
                    </div>
                  </section>

                  {/* Aksi Cepat */}
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:px-6">
                    <h2 className="mb-3.5 text-[15px] font-bold text-[#082567]">Aksi Cepat</h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {quickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.id}
                            type="button"
                            onClick={action.onClick}
                            className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#082567]">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-[#082567]">
                                {action.label}
                              </p>
                              <p className="truncate text-[12px] text-slate-500">{action.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Pesanan Masuk & Operasional */}
                  <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-8">
                      <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                        <div>
                          <h2 className="text-[16px] font-bold text-[#082567]">Pesanan Terbaru</h2>
                          <p className="text-[13px] text-slate-500">
                            Siapkan paket sebelum jadwal jemput kurir BUMDes
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {[
                            { id: 'all', label: 'Semua' },
                            { id: 'perlu_diproses', label: 'Perlu Diproses' },
                            { id: 'siap_kirim', label: 'Siap Kirim' },
                          ].map((filter) => (
                            <button
                              key={filter.id}
                              type="button"
                              onClick={() => setOrderFilter(filter.id)}
                              className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                                orderFilter === filter.id
                                  ? 'bg-[#082567] text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {filter.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {renderOrderList(filteredOrders.slice(0, 5), true)}

                      {orders.length > 5 && (
                        <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                          <Link
                            to="/dashboard_umkm?tab=pesanan"
                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:text-[#082567]"
                          >
                            Lihat semua ({orders.length} pesanan)
                            <Icons.ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Kolom Kanan: Pick-up & Pengemasan */}
                    <div className="space-y-6 lg:col-span-4">
                      <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                            <Icons.Truck className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[14px] font-bold text-[#082567]">
                              Pick-up Kurir BUMDes
                            </p>
                            <p className="mt-0.5 text-[12px] text-slate-500">
                              Jadwal {store?.pickup_schedule || '15:30 WIB'} • {store?.village || 'DesaKita'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPickupConfirmed((prev) => !prev)}
                          className={`mt-4 w-full rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                            pickupConfirmed
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'border border-slate-200 bg-slate-50 text-[#082567] hover:bg-slate-100'
                          }`}
                        >
                          {pickupConfirmed ? 'Titik Jemput Dikonfirmasi' : 'Konfirmasi Titik Jemput'}
                        </button>
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                        <h2 className="text-[15px] font-bold text-[#082567]">
                          Standar Pengemasan BUMDes
                        </h2>
                        <ul className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-slate-600">
                          <li className="rounded-xl bg-slate-50 p-3">
                            <span className="font-semibold text-slate-800">Produk kering &amp; kemasan: </span>
                            Gunakan bubble wrap dan kardus rapat agar aman selama pengiriman.
                          </li>
                          <li className="rounded-xl bg-slate-50 p-3">
                            <span className="font-semibold text-slate-800">Hasil panen segar: </span>
                            Pakai kemasan berlubang agar sirkulasi udara terjaga.
                          </li>
                        </ul>
                        <p className="mt-3.5 border-t border-slate-100 pt-3 text-[12px] text-emerald-700">
                          Dana pembeli aman di Rekening Bersama DesaKita hingga pesanan diterima.
                        </p>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modal Tarik Saldo Escrow (Live PostgreSQL) */}
      {withdrawModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-[1px]">
          <form
            onSubmit={handleWithdrawSubmit}
            noValidate
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#082567]">Tarik Saldo Escrow</h3>
              <button
                type="button"
                onClick={() => setWithdrawModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Tutup modal"
              >
                <Icons.X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
              <p className="text-[12px] text-slate-500">Saldo Siap Cair</p>
              <p className="mt-0.5 text-[20px] font-bold text-[#082567] tabular-nums">
                {formatRupiah(kpi.escrowAvailable)}
              </p>
            </div>

            {withdrawError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
                {withdrawError}
              </div>
            )}

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-600">
                  Nominal Pencairan (Rp)
                </label>
                <input
                  type="number"
                  min="1"
                  max={Math.round(kpi.escrowAvailable || 0)}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px] text-slate-800 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">Bank</label>
                  <input
                    type="text"
                    value={withdrawBank}
                    onChange={(e) => setWithdrawBank(e.target.value)}
                    placeholder="Bank BRI"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] text-slate-800 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">
                    No. Rekening
                  </label>
                  <input
                    type="text"
                    value={withdrawAccount}
                    onChange={(e) => setWithdrawAccount(e.target.value)}
                    placeholder="1234-01-..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] text-slate-800 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-slate-600">
                  Atas Nama Rekening
                </label>
                <input
                  type="text"
                  value={withdrawHolder}
                  onChange={(e) => setWithdrawHolder(e.target.value)}
                  placeholder="Nama pemilik rekening"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] text-slate-800 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setWithdrawModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={withdrawLoading}
                className="flex-1 rounded-xl bg-[#082567] py-2.5 text-[13px] font-semibold text-white hover:bg-[#0D358C] disabled:opacity-60 cursor-pointer"
              >
                {withdrawLoading ? 'Memproses...' : 'Konfirmasi Cairkan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
