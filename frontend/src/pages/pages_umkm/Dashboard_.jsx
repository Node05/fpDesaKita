import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import logoDesaKitaSeller from '../../assets/desakita-seller.png';
import supportIcon from '../../assets/support.png';
import Button from '../../components/ui/Button';
import { getCurrentUser, getStoredUser } from '../../services/api';

const NAV_ITEMS = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'pesanan', label: 'Pesanan Masuk' },
  { id: 'produk', label: 'Produk Saya' },
  { id: 'saldo', label: 'Saldo & Pencairan' },
  { id: 'toko', label: 'Profil Toko' },
];

const INITIAL_ORDERS = [
  {
    id: 'DK-2409-081',
    timeAgo: '10 mnt lalu',
    buyer: 'Ibu Ratna Dewi',
    courier: 'JNE Reguler • Jakarta Selatan',
    product: 'Madu Hutan Liar Sumbawa 500ml',
    qty: 2,
    total: 310000,
    status: 'perlu_diproses',
    image:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'DK-2409-079',
    timeAgo: '35 mnt lalu',
    buyer: 'Dapur Sunda',
    courier: 'Kurir Desa • Bandung Wetan',
    product: 'Beras Pandan Wangi Organik 5kg',
    qty: 4,
    total: 380000,
    status: 'siap_kirim',
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'DK-2409-074',
    timeAgo: '2 jam lalu',
    buyer: 'Bpk. Hendro',
    courier: 'J&T Cargo • Semarang Tengah',
    product: 'Gula Aren Cetak Nira Asli 1kg',
    qty: 5,
    total: 175000,
    status: 'siap_kirim',
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'DK-2409-068',
    timeAgo: '5 jam lalu',
    buyer: 'Sari Kusuma',
    courier: 'SiCepat • Depok',
    product: 'Kopi Robusta Pasir Wangi 250g',
    qty: 3,
    total: 114000,
    status: 'dikirim',
    image:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=160&q=80',
  },
];

const INITIAL_PRODUCTS = [
  {
    id: 'prd-1',
    name: 'Madu Hutan Liar Sumbawa 500ml',
    category: 'Olahan Pangan',
    price: 155000,
    stock: 18,
    sold: 64,
    active: true,
    image:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prd-2',
    name: 'Beras Pandan Wangi Organik 5kg',
    category: 'Hasil Pertanian',
    price: 95000,
    stock: 32,
    sold: 112,
    active: true,
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prd-3',
    name: 'Gula Aren Cetak Nira Asli 1kg',
    category: 'Olahan Pangan',
    price: 35000,
    stock: 45,
    sold: 89,
    active: true,
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prd-4',
    name: 'Kopi Robusta Pasir Wangi 250g',
    category: 'Minuman & Kopi',
    price: 38000,
    stock: 0,
    sold: 51,
    active: false,
    image:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=160&q=80',
  },
];

const ANALYTICS_DATA = {
  '7d': {
    summary: {
      revenue: { value: 'Rp 14.850.000', delta: '+12,4% vs 7 hari lalu' },
      orders: { value: '128', delta: 'Rata-rata Rp 116.015 / order' },
      visitors: { value: '1.420', delta: '+8,1% kunjungan toko' },
      conversion: { value: '9,0%', delta: 'Rating toko 4,9 / 5,0' },
    },
    series: [
      { label: '02 Des', revenue: 1800000, orders: 16, visitors: 185, conversion: 8.6 },
      { label: '03 Des', revenue: 2150000, orders: 19, visitors: 210, conversion: 9.0 },
      { label: '04 Des', revenue: 1550000, orders: 14, visitors: 172, conversion: 8.1 },
      { label: '05 Des', revenue: 2300000, orders: 20, visitors: 215, conversion: 9.3 },
      { label: '06 Des', revenue: 2500000, orders: 21, visitors: 224, conversion: 9.4 },
      { label: '07 Des', revenue: 3100000, orders: 26, visitors: 262, conversion: 9.9 },
      { label: '08 Des', revenue: 1450000, orders: 12, visitors: 152, conversion: 7.9 },
    ],
  },
  '30d': {
    summary: {
      revenue: { value: 'Rp 58.420.000', delta: '+16,8% vs bulan lalu' },
      orders: { value: '512', delta: 'Rata-rata Rp 114.101 / order' },
      visitors: { value: '5.840', delta: '+11,2% kunjungan toko' },
      conversion: { value: '8,8%', delta: 'Rating toko 4,9 / 5,0' },
    },
    series: [
      { label: 'Mgg 1', revenue: 12400000, orders: 109, visitors: 1290, conversion: 8.4 },
      { label: 'Mgg 2', revenue: 14920000, orders: 132, visitors: 1480, conversion: 8.9 },
      { label: 'Mgg 3', revenue: 16250000, orders: 143, visitors: 1650, conversion: 8.7 },
      { label: 'Mgg 4', revenue: 14850000, orders: 128, visitors: 1420, conversion: 9.0 },
    ],
  },
};

const CATEGORY_SALES = [
  { name: 'Hasil Pertanian', omzet: 6850000 },
  { name: 'Olahan Pangan', omzet: 4920000 },
  { name: 'Minuman & Kopi', omzet: 2180000 },
  { name: 'Kerajinan', omzet: 900000 },
];

const METRIC_OPTIONS = [
  { id: 'revenue', label: 'Total Pendapatan' },
  { id: 'orders', label: 'Total Pesanan' },
  { id: 'visitors', label: 'Pengunjung Toko' },
  { id: 'conversion', label: 'Tingkat Konversi' },
];

const PAYOUT_HISTORY = [
  { id: 'WD-0912', date: '05 Des 2026', bank: 'BRI •••• 4821', amount: 4500000, status: 'Selesai' },
  { id: 'WD-0891', date: '28 Nov 2026', bank: 'BRI •••• 4821', amount: 3200000, status: 'Selesai' },
  { id: 'WD-0864', date: '19 Nov 2026', bank: 'BRI •••• 4821', amount: 2750000, status: 'Selesai' },
];

const ORDER_STATUS_META = {
  perlu_diproses: {
    label: 'Perlu Diproses',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    nextAction: 'Proses Pesanan',
    nextStatus: 'siap_kirim',
  },
  siap_kirim: {
    label: 'Siap Kirim',
    dotClass: 'bg-primary-400',
    textClass: 'text-primary-500',
    nextAction: 'Tandai Dikirim',
    nextStatus: 'dikirim',
  },
  dikirim: {
    label: 'Dikirim',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    nextAction: null,
    nextStatus: null,
  },
};

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

function formatCompactAxis(metricId, value) {
  if (metricId === 'revenue') {
    if (value >= 1000000) return `${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 1)} jt`;
    if (value >= 1000) return `${Math.round(value / 1000)} rb`;
    return `${value}`;
  }
  if (metricId === 'conversion') return `${value}%`;
  return `${value}`;
}

function formatMetricTooltip(metricId, value) {
  if (metricId === 'revenue') return formatRupiah(value);
  if (metricId === 'orders') return `${value} pesanan`;
  if (metricId === 'visitors') return `${Number(value).toLocaleString('id-ID')} kunjungan`;
  if (metricId === 'conversion') return `${value}%`;
  return String(value);
}

function CustomAreaTooltip({ active, payload, label, metricId }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  const metricLabel =
    METRIC_OPTIONS.find((m) => m.id === metricId)?.label || 'Nilai';

  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
        {formatMetricTooltip(metricId, payload[0].value)}
      </p>
      {metricId !== 'orders' && item?.orders !== undefined && (
        <p className="mt-0.5 text-[11px] text-neutral-400">
          {metricLabel} • {item.orders} pesanan
        </p>
      )}
    </div>
  );
}

function CustomCategoryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] font-semibold text-neutral-400">{label}</p>
      <p className="mt-0.5 text-body-2 font-bold text-primary-500 tabular-nums">
        {formatRupiah(payload[0].value)}
      </p>
    </div>
  );
}

export default function DashboardUmkmPage() {
  const [activeNav, setActiveNav] = useState('ringkasan');
  const [user, setUser] = useState(() => getStoredUser());

  const [period, setPeriod] = useState('7d');
  const [activeMetric, setActiveMetric] = useState('revenue');

  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [orderFilter, setOrderFilter] = useState('all');

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [productQuery, setProductQuery] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Hasil Pertanian',
    price: '',
    stock: '',
  });

  const [balance, setBalance] = useState(9650000);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [payouts, setPayouts] = useState(PAYOUT_HISTORY);
  const [payoutNotice, setPayoutNotice] = useState('');

  const [storeProfile, setStoreProfile] = useState({
    name: 'Nasi Gurih Dua Putra',
    category: 'Hasil Pertanian & Olahan Pangan',
    location: 'Desa Sukamaju, Kec. Ciawi, Kab. Bogor',
    hours: '07.00 – 17.00 WIB',
    description:
      'Menyediakan hasil panen organik dan olahan pangan khas desa yang diproduksi langsung oleh kelompok tani setempat.',
  });
  const [storeSaved, setStoreSaved] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((res) => {
        if (active && res?.user) setUser(res.user);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const orderCounts = useMemo(
    () => ({
      perlu_diproses: orders.filter((o) => o.status === 'perlu_diproses').length,
      siap_kirim: orders.filter((o) => o.status === 'siap_kirim').length,
      dikirim: orders.filter((o) => o.status === 'dikirim').length,
    }),
    [orders]
  );

  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stock === 0 || !p.active).length,
    [products]
  );

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, productQuery]);

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.sold - a.sold).slice(0, 4),
    [products]
  );

  const currentAnalytics = ANALYTICS_DATA[period];

  const handleAdvanceOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const next = ORDER_STATUS_META[order.status]?.nextStatus;
        return next ? { ...order, status: next } : order;
      })
    );
  };

  const handleToggleProduct = (productId) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name.trim() || !Number(newProduct.price)) return;
    const created = {
      id: `prd-${Date.now()}`,
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: Number(newProduct.price),
      stock: Number(newProduct.stock || 0),
      sold: 0,
      active: Number(newProduct.stock || 0) > 0,
      image:
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=160&q=80',
    };
    setProducts((prev) => [created, ...prev]);
    setNewProduct({ name: '', category: 'Hasil Pertanian', price: '', stock: '' });
    setShowAddProduct(false);
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    const nominal = Number(withdrawAmount);
    if (!nominal || nominal < 50000 || nominal > balance) {
      setPayoutNotice('Masukkan nominal antara Rp 50.000 hingga saldo tersedia.');
      return;
    }
    setBalance((prev) => prev - nominal);
    setPayouts((prev) => [
      {
        id: `WD-${Math.floor(1000 + Math.random() * 9000)}`,
        date: 'Hari ini',
        bank: 'BRI •••• 4821',
        amount: nominal,
        status: 'Diproses',
      },
      ...prev,
    ]);
    setWithdrawAmount('');
    setPayoutNotice('Permintaan penarikan dana berhasil dikirim.');
  };

  const handleSaveStore = (e) => {
    e.preventDefault();
    setStoreSaved(true);
    window.setTimeout(() => setStoreSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-primary text-neutral-500 flex flex-col">
      {/* Top Navbar Seller */}
      <header className="w-full bg-neutral-100 border-b border-neutral-300 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <Link to="/dashboard_umkm" className="inline-flex items-center shrink-0">
            <img
              src={logoDesaKitaSeller}
              alt="DesaKita Seller"
              className="h-9 md:h-10 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/beranda"
              className="text-body-3 font-semibold text-primary-500 hover:text-primary-400 transition-colors"
            >
              Mode Pembeli
            </Link>
            <Link
              to="/cara-belanja"
              title="Pusat Bantuan DesaKita Care"
              aria-label="Pusat Bantuan DesaKita Care"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white transition-colors hover:border-primary-300 hover:bg-primary-100/20"
            >
              <img
                src={supportIcon}
                alt="DesaKita Care"
                className="h-6 w-6 object-contain"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Body Layout */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-start gap-6">
          {/* Sidebar Seller */}
          <aside className="w-full md:w-64 shrink-0 md:sticky md:top-24 bg-neutral-100 rounded-[24px] p-7 shadow-small border border-slate-200/70">
            <div className="mb-6">
              <p className="text-body-3 text-neutral-400">Toko Mitra</p>
              <h2 className="mt-0.5 text-body-1 font-bold text-primary-500 leading-snug">
                {storeProfile.name}
              </h2>
            </div>

            <nav>
              <ul className="divide-y divide-[#CBD5E1] border-t border-[#CBD5E1]">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeNav === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setActiveNav(item.id)}
                        className={`flex w-full cursor-pointer items-center justify-between py-4 text-left text-body-1 text-primary-500 transition-colors hover:opacity-75 ${isActive ? 'font-bold' : 'font-normal'
                          }`}
                      >
                        <span>{item.label}</span>
                        {item.id === 'pesanan' && orderCounts.perlu_diproses > 0 && (
                          <span className="text-body-3 font-semibold text-primary-400 tabular-nums">
                            {orderCounts.perlu_diproses}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-6 border-t border-[#CBD5E1] pt-4">
              <Link
                to="/profil"
                className="inline-flex items-center gap-1.5 text-body-3 font-semibold text-neutral-400 hover:text-primary-500 transition-colors"
              >
                <span>←</span>
                <span>Kembali ke Profil</span>
              </Link>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 w-full min-w-0">
            {/* TAB: RINGKASAN */}
            {activeNav === 'ringkasan' && (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h1 className="text-heading-2 font-bold text-primary-500">
                      Ringkasan Toko
                    </h1>
                    <p className="mt-0.5 text-body-2 text-neutral-400">
                      {user?.name ? `${user.name} • ` : ''}
                      Saldo siap tarik{' '}
                      <button
                        type="button"
                        onClick={() => setActiveNav('saldo')}
                        className="cursor-pointer font-semibold text-primary-500 hover:underline tabular-nums"
                      >
                        {formatRupiah(balance)}
                      </button>
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    className="text-body-2!"
                    onClick={() => {
                      setActiveNav('produk');
                      setShowAddProduct(true);
                    }}
                  >
                    + Tambah Produk
                  </Button>
                </div>

                {/* 1. YANG PERLU DILAKUKAN (Shopee Seller To-Do Strip) */}
                <section className="rounded-2xl border border-neutral-200 bg-white">
                  <div className="border-b border-neutral-200 px-6 py-4">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Yang Perlu Dilakukan
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 divide-y divide-neutral-200 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('pesanan');
                        setOrderFilter('perlu_diproses');
                      }}
                      className="cursor-pointer px-6 py-5 text-center transition-colors hover:bg-neutral-100/60"
                    >
                      <p className="text-[28px] font-bold leading-none text-primary-400 tabular-nums">
                        {orderCounts.perlu_diproses}
                      </p>
                      <p className="mt-2 text-body-3 font-medium text-neutral-500">
                        Perlu Diproses
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('pesanan');
                        setOrderFilter('siap_kirim');
                      }}
                      className="cursor-pointer px-6 py-5 text-center transition-colors hover:bg-neutral-100/60"
                    >
                      <p className="text-[28px] font-bold leading-none text-primary-500 tabular-nums">
                        {orderCounts.siap_kirim}
                      </p>
                      <p className="mt-2 text-body-3 font-medium text-neutral-500">
                        Siap Dikirim
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('pesanan');
                        setOrderFilter('dikirim');
                      }}
                      className="cursor-pointer px-6 py-5 text-center transition-colors hover:bg-neutral-100/60"
                    >
                      <p className="text-[28px] font-bold leading-none text-primary-500 tabular-nums">
                        {orderCounts.dikirim}
                      </p>
                      <p className="mt-2 text-body-3 font-medium text-neutral-500">
                        Sedang Dikirim
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveNav('produk')}
                      className="cursor-pointer px-6 py-5 text-center transition-colors hover:bg-neutral-100/60"
                    >
                      <p className="text-[28px] font-bold leading-none text-primary-500 tabular-nums">
                        {outOfStockCount}
                      </p>
                      <p className="mt-2 text-body-3 font-medium text-neutral-500">
                        Produk Habis / Nonaktif
                      </p>
                    </button>
                  </div>
                </section>

                {/* 2. PERFORMA TOKO (Shopee-style Metric Switcher + Recharts AreaChart) */}
                <section className="rounded-2xl border border-neutral-200 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-4">
                    <div>
                      <h2 className="text-body-1 font-bold text-primary-500">
                        Performa Toko
                      </h2>
                      <p className="text-body-3 text-neutral-400">
                        Klik metrik di bawah untuk mengubah grafik tren
                      </p>
                    </div>

                    <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 text-body-3">
                      {[
                        { id: '7d', label: '7 Hari' },
                        { id: '30d', label: '30 Hari' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPeriod(opt.id)}
                          className={`cursor-pointer rounded-md px-3 py-1 font-semibold transition-colors ${period === opt.id
                              ? 'bg-white text-primary-500 shadow-xs'
                              : 'text-neutral-400 hover:text-neutral-500'
                            }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4 Selectable Metric Tiles */}
                  <div className="grid grid-cols-1 divide-y divide-neutral-200 border-b border-neutral-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
                    {METRIC_OPTIONS.map((metric) => {
                      const stat = currentAnalytics.summary[metric.id];
                      const selected = activeMetric === metric.id;
                      return (
                        <button
                          key={metric.id}
                          type="button"
                          onClick={() => setActiveMetric(metric.id)}
                          className={`cursor-pointer border-t-2 px-5 py-4 text-left transition-colors ${selected
                              ? 'border-t-primary-400 bg-primary-100/10'
                              : 'border-t-transparent hover:bg-neutral-100/50'
                            }`}
                        >
                          <p className="text-body-3 text-neutral-400">
                            {metric.label}
                          </p>
                          <p className="mt-1.5 text-[22px] font-bold tracking-tight text-primary-500 tabular-nums">
                            {stat.value}
                          </p>
                          <p className="mt-1 text-[12px] text-neutral-400">
                            {stat.delta}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Recharts AreaChart */}
                  <div className="p-6">
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={currentAnalytics.series}
                          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="sellerMetricFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#0062FF" stopOpacity={0.16} />
                              <stop offset="100%" stopColor="#0062FF" stopOpacity={0.01} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#E2E8F0"
                          />
                          <XAxis
                            dataKey="label"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748B', fontSize: 12 }}
                            dy={8}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            width={52}
                            tick={{ fill: '#64748B', fontSize: 12 }}
                            tickFormatter={(val) =>
                              formatCompactAxis(activeMetric, val)
                            }
                          />
                          <Tooltip
                            content={
                              <CustomAreaTooltip metricId={activeMetric} />
                            }
                          />
                          <Area
                            type="monotone"
                            dataKey={activeMetric}
                            stroke="#0062FF"
                            strokeWidth={2.5}
                            fill="url(#sellerMetricFill)"
                            dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#0062FF', strokeWidth: 2 }}
                            activeDot={{ r: 5, fill: '#0062FF', stroke: '#FFFFFF', strokeWidth: 2 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </section>

                {/* 3. OPERASIONAL: PESANAN TERBARU + KONTRIBUSI KATEGORI & PRODUK TERLARIS */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                  {/* Pesanan Terbaru */}
                  <section className="rounded-2xl border border-neutral-200 bg-white lg:col-span-7">
                    <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-6 py-4">
                      <h2 className="text-body-1 font-bold text-primary-500">
                        Pesanan Terbaru
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveNav('pesanan')}
                        className="cursor-pointer text-body-3 font-semibold text-primary-400 hover:underline"
                      >
                        Lihat semua
                      </button>
                    </div>

                    <div className="divide-y divide-neutral-200">
                      {orders.map((order) => {
                        const meta = ORDER_STATUS_META[order.status];
                        return (
                          <div
                            key={order.id}
                            className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <img
                                src={order.image}
                                alt={order.product}
                                className="h-12 w-12 shrink-0 rounded-xl border border-neutral-200 object-cover"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-neutral-400">
                                  <span className="font-semibold text-neutral-500">
                                    #{order.id}
                                  </span>
                                  <span>•</span>
                                  <span>{order.timeAgo}</span>
                                </div>
                                <p className="mt-0.5 truncate text-body-2 font-semibold text-primary-500">
                                  {order.product} ({order.qty}x)
                                </p>
                                <p className="truncate text-body-3 text-neutral-400">
                                  {order.buyer} — {order.courier}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1.5">
                              <p className="text-body-2 font-bold text-primary-500 tabular-nums">
                                {formatRupiah(order.total)}
                              </p>

                              {meta.nextAction ? (
                                <button
                                  type="button"
                                  onClick={() => handleAdvanceOrder(order.id)}
                                  className="cursor-pointer rounded-lg border border-primary-400 px-3 py-1 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-primary-400 hover:text-white"
                                >
                                  {meta.nextAction}
                                </button>
                              ) : (
                                <span
                                  className={`inline-flex items-center gap-1.5 text-body-3 font-semibold ${meta.textClass}`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                                  {meta.label}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Omzet per Kategori (Recharts BarChart) + Produk Terlaris */}
                  <div className="space-y-6 lg:col-span-5">
                    <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                      <h2 className="text-body-1 font-bold text-primary-500">
                        Omzet per Kategori
                      </h2>
                      <div className="mt-4 h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={CATEGORY_SALES}
                            layout="vertical"
                            margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              horizontal={false}
                              stroke="#E2E8F0"
                            />
                            <XAxis
                              type="number"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#64748B', fontSize: 11 }}
                              tickFormatter={(val) =>
                                formatCompactAxis('revenue', val)
                              }
                            />
                            <YAxis
                              type="category"
                              dataKey="name"
                              axisLine={false}
                              tickLine={false}
                              width={106}
                              tick={{ fill: '#334155', fontSize: 12 }}
                            />
                            <Tooltip content={<CustomCategoryTooltip />} />
                            <Bar
                              dataKey="omzet"
                              fill="#0062FF"
                              radius={[0, 6, 6, 0]}
                              barSize={16}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </section>

                    <section className="rounded-2xl border border-neutral-200 bg-white">
                      <div className="border-b border-neutral-200 px-6 py-4">
                        <h2 className="text-body-1 font-bold text-primary-500">
                          Produk Terlaris
                        </h2>
                      </div>
                      <div className="divide-y divide-neutral-200">
                        {topProducts.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 px-6 py-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-body-3 font-semibold text-primary-500">
                                {item.name}
                              </p>
                              <p className="text-[12px] text-neutral-400">
                                {item.sold} terjual
                              </p>
                            </div>
                            <p className="shrink-0 text-body-3 font-bold text-primary-500 tabular-nums">
                              {formatRupiah(item.price * item.sold)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PESANAN MASUK */}
            {activeNav === 'pesanan' && (
              <div>
                <h1 className="text-heading-2 font-bold text-primary-500">
                  Pesanan Masuk
                </h1>

                <div className="mt-4 flex flex-wrap gap-1 border-b border-neutral-200">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'perlu_diproses', label: 'Perlu Diproses' },
                    { id: 'siap_kirim', label: 'Siap Kirim' },
                    { id: 'dikirim', label: 'Dikirim' },
                  ].map((tab) => {
                    const active = orderFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOrderFilter(tab.id)}
                        className={`cursor-pointer border-b-2 px-4 py-2.5 text-body-2 font-semibold transition ${active
                            ? 'border-primary-400 text-primary-500'
                            : 'border-transparent text-neutral-400 hover:text-neutral-500'
                          }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-2xl border border-neutral-200 bg-white divide-y divide-neutral-200">
                  {filteredOrders.length === 0 ? (
                    <p className="px-6 py-10 text-center text-body-2 text-neutral-400">
                      Tidak ada pesanan di status ini.
                    </p>
                  ) : (
                    filteredOrders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      return (
                        <div
                          key={order.id}
                          className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-4 min-w-0">
                            <img
                              src={order.image}
                              alt={order.product}
                              className="h-14 w-14 shrink-0 rounded-xl border border-neutral-200 object-cover"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 text-body-3 text-neutral-400">
                                <span className="font-semibold text-neutral-500">
                                  #{order.id}
                                </span>
                                <span>•</span>
                                <span>{order.timeAgo}</span>
                                <span>•</span>
                                <span
                                  className={`inline-flex items-center gap-1.5 font-semibold ${meta.textClass}`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                                  {meta.label}
                                </span>
                              </div>
                              <p className="mt-1 text-body-2 font-semibold text-primary-500">
                                {order.product} ({order.qty}x)
                              </p>
                              <p className="text-body-3 text-neutral-400">
                                {order.buyer} — {order.courier}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                            <p className="text-body-1 font-bold text-primary-500 tabular-nums">
                              {formatRupiah(order.total)}
                            </p>
                            {meta.nextAction && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceOrder(order.id)}
                                className="cursor-pointer rounded-lg bg-primary-400 px-3.5 py-1.5 text-body-3 font-semibold text-white transition-colors hover:bg-primary-500"
                              >
                                {meta.nextAction}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB: PRODUK SAYA */}
            {activeNav === 'produk' && (
              <div className="space-y-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <h1 className="text-heading-2 font-bold text-primary-500">
                    Produk Saya
                  </h1>
                  <Button
                    type="button"
                    variant="primary"
                    className="text-body-2!"
                    onClick={() => setShowAddProduct((v) => !v)}
                  >
                    {showAddProduct ? 'Tutup Form' : '+ Tambah Produk'}
                  </Button>
                </div>

                {showAddProduct && (
                  <form
                    onSubmit={handleAddProduct}
                    className="rounded-2xl border border-neutral-200 bg-white p-6"
                  >
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Tambah Produk Baru
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                          Nama Produk
                        </label>
                        <input
                          type="text"
                          required
                          value={newProduct.name}
                          onChange={(e) =>
                            setNewProduct((p) => ({ ...p, name: e.target.value }))
                          }
                          placeholder="Contoh: Beras Merah Organik 2kg"
                          className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                          Kategori
                        </label>
                        <select
                          value={newProduct.category}
                          onChange={(e) =>
                            setNewProduct((p) => ({ ...p, category: e.target.value }))
                          }
                          className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-body-2 outline-none focus:border-primary-400"
                        >
                          <option>Hasil Pertanian</option>
                          <option>Olahan Pangan</option>
                          <option>Minuman &amp; Kopi</option>
                          <option>Kerajinan Tangan</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                          Harga (Rp)
                        </label>
                        <input
                          type="number"
                          required
                          min="1000"
                          value={newProduct.price}
                          onChange={(e) =>
                            setNewProduct((p) => ({ ...p, price: e.target.value }))
                          }
                          placeholder="45000"
                          className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                          Stok Awal
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={newProduct.stock}
                          onChange={(e) =>
                            setNewProduct((p) => ({ ...p, stock: e.target.value }))
                          }
                          placeholder="20"
                          className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddProduct(false)}
                        className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2 text-body-3 font-semibold text-neutral-500 hover:bg-neutral-100"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="cursor-pointer rounded-xl bg-primary-400 px-4 py-2 text-body-3 font-semibold text-white hover:bg-primary-500"
                      >
                        Simpan Produk
                      </button>
                    </div>
                  </form>
                )}

                <div className="rounded-2xl border border-neutral-200 bg-white">
                  <div className="border-b border-neutral-200 px-6 py-4">
                    <input
                      type="text"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      placeholder="Cari nama produk atau kategori..."
                      className="w-full max-w-sm rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-body-2 outline-none focus:border-primary-400"
                    />
                  </div>

                  <div className="divide-y divide-neutral-200">
                    {filteredProducts.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-12 shrink-0 rounded-xl border border-neutral-200 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-body-2 font-semibold text-primary-500">
                              {item.name}
                            </p>
                            <p className="text-body-3 text-neutral-400">
                              {item.category} • Stok {item.stock} • {item.sold} terjual
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-5 sm:justify-end">
                          <p className="text-body-2 font-bold text-primary-500 tabular-nums">
                            {formatRupiah(item.price)}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleToggleProduct(item.id)}
                            className={`cursor-pointer text-body-3 font-semibold hover:underline ${item.active ? 'text-primary-400' : 'text-neutral-400'
                              }`}
                          >
                            {item.active ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SALDO & PENCAIRAN */}
            {activeNav === 'saldo' && (
              <div className="space-y-6">
                <h1 className="text-heading-2 font-bold text-primary-500">
                  Saldo &amp; Pencairan
                </h1>

                <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <p className="text-body-3 text-neutral-400">Saldo Tersedia</p>
                      <p className="mt-1 text-heading-2 font-bold text-primary-500 tabular-nums">
                        {formatRupiah(balance)}
                      </p>
                      <p className="mt-2 text-body-3 text-neutral-400">
                        Rekening tujuan: Bank BRI •••• 4821
                      </p>
                    </div>

                    <form onSubmit={handleWithdraw} className="space-y-3 md:col-span-7">
                      <label className="block text-body-3 font-semibold text-neutral-500">
                        Nominal Penarikan (Rp)
                      </label>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                          type="number"
                          min="50000"
                          max={balance}
                          value={withdrawAmount}
                          onChange={(e) => {
                            setPayoutNotice('');
                            setWithdrawAmount(e.target.value);
                          }}
                          placeholder="Minimal Rp 50.000"
                          className="flex-1 rounded-xl border border-neutral-300 px-4 py-2.5 text-body-2 outline-none focus:border-primary-400"
                        />
                        <Button type="submit" variant="primary" className="text-body-2!">
                          Tarik Dana
                        </Button>
                      </div>
                      {payoutNotice && (
                        <p className="text-body-3 font-medium text-primary-500">
                          {payoutNotice}
                        </p>
                      )}
                    </form>
                  </div>
                </section>

                <section className="rounded-2xl border border-neutral-200 bg-white">
                  <div className="border-b border-neutral-200 px-6 py-4">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Riwayat Pencairan
                    </h2>
                  </div>
                  <div className="divide-y divide-neutral-200">
                    {payouts.map((row) => (
                      <div
                        key={row.id}
                        className="flex items-center justify-between gap-4 px-6 py-4"
                      >
                        <div>
                          <p className="text-body-2 font-semibold text-primary-500">
                            {row.id} • {row.bank}
                          </p>
                          <p className="text-body-3 text-neutral-400">{row.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-body-2 font-bold text-primary-500 tabular-nums">
                            {formatRupiah(row.amount)}
                          </p>
                          <p className="text-body-3 text-neutral-400">{row.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB: PROFIL TOKO */}
            {activeNav === 'toko' && (
              <div className="space-y-6">
                <h1 className="text-heading-2 font-bold text-primary-500">
                  Profil Toko
                </h1>

                <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
                  <form
                    onSubmit={handleSaveStore}
                    className="grid grid-cols-1 gap-8 md:grid-cols-12"
                  >
                    <div className="md:col-span-4">
                      <h2 className="text-body-1 font-bold text-primary-500">
                        Informasi Toko
                      </h2>
                      <p className="mt-1 text-body-3 text-neutral-400">
                        Data ini tampil di halaman toko Anda pada katalog DesaKita.
                      </p>
                      {storeSaved && (
                        <p className="mt-3 text-body-3 font-semibold text-tertiary-400">
                          Perubahan profil toko tersimpan.
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 md:col-span-8 md:max-w-lg">
                      <div>
                        <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                          Nama Toko
                        </label>
                        <input
                          type="text"
                          value={storeProfile.name}
                          onChange={(e) =>
                            setStoreProfile((p) => ({ ...p, name: e.target.value }))
                          }
                          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                          Alamat / Desa
                        </label>
                        <input
                          type="text"
                          value={storeProfile.location}
                          onChange={(e) =>
                            setStoreProfile((p) => ({ ...p, location: e.target.value }))
                          }
                          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                          Jam Operasional
                        </label>
                        <input
                          type="text"
                          value={storeProfile.hours}
                          onChange={(e) =>
                            setStoreProfile((p) => ({ ...p, hours: e.target.value }))
                          }
                          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                          Deskripsi Singkat
                        </label>
                        <textarea
                          rows={3}
                          value={storeProfile.description}
                          onChange={(e) =>
                            setStoreProfile((p) => ({
                              ...p,
                              description: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-body-2 outline-none focus:border-primary-400"
                        />
                      </div>

                      <div className="pt-2">
                        <Button type="submit" variant="primary" className="text-body-2!">
                          Simpan Perubahan
                        </Button>
                      </div>
                    </div>
                  </form>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
