import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import Button from '../../components/ui/Button';
import {
  getCurrentUser,
  getMyReviews,
  getMyUmkm,
  getOrders,
  getStoredUser,
  getUmkm,
  saveAuthSession,
} from '../../services/api';

const FAVORITE_STORES_KEY = 'desakita_favorite_stores';

const STATUS_BADGE = {
  paid: { label: 'Lunas', style: 'bg-emerald-50 text-emerald-700' },
  pending: { label: 'Belum Dibayar', style: 'bg-amber-50 text-amber-700' },
  verifying: { label: 'Diproses', style: 'bg-blue-50 text-blue-700' },
  failed: { label: 'Dibatalkan', style: 'bg-red-50 text-red-700' },
  expired: { label: 'Kedaluwarsa', style: 'bg-neutral-100 text-neutral-500' },
};

const ROLE_LABELS = {
  pembeli: 'Pembeli',
  penjual: 'Mitra UMKM',
  admin: 'Administrator',
};

function formatRupiah(amount) {
  return `Rp ${Math.round(Number(amount) || 0).toLocaleString('id-ID')}`;
}

function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function loadSavedStoreIds() {
  try {
    const raw = localStorage.getItem(FAVORITE_STORES_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function Profil() {
  const [user, setUser] = useState(() => getStoredUser());
  const [myStore, setMyStore] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [stores, setStores] = useState([]);
  const [savedStoreIds, setSavedStoreIds] = useState(() => loadSavedStoreIds());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.allSettled([
      getCurrentUser(),
      getMyUmkm(),
      getOrders(),
      getMyReviews(),
      getUmkm(),
    ]).then(([meRes, myUmkmRes, ordersRes, reviewsRes, umkmRes]) => {
      if (!active) return;

      if (meRes.status === 'fulfilled' && meRes.value?.user) {
        setUser(meRes.value.user);
        saveAuthSession({ user: meRes.value.user });
      }
      if (myUmkmRes.status === 'fulfilled') {
        setMyStore(myUmkmRes.value?.store || null);
      }
      if (ordersRes.status === 'fulfilled') {
        const list = ordersRes.value?.orders || ordersRes.value || [];
        setOrders(Array.isArray(list) ? list : []);
      }
      if (reviewsRes.status === 'fulfilled') {
        setReviews(reviewsRes.value?.reviews || []);
      }
      if (umkmRes.status === 'fulfilled') {
        const list = umkmRes.value?.data || umkmRes.value?.umkm || umkmRes.value || [];
        setStores(Array.isArray(list) ? list : []);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const toggleStoreSaved = (storeId) => {
    setSavedStoreIds((prev) => {
      const exists = prev.includes(storeId);
      const next = exists ? prev.filter((id) => id !== storeId) : [...prev, storeId];
      localStorage.setItem(FAVORITE_STORES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.payment_status === 'paid');
    const pendingOrders = orders.filter((o) => o.payment_status === 'pending');
    const totalContribution = paidOrders.reduce(
      (sum, o) => sum + (Number(o.total_amount) || 0),
      0
    );

    return [
      {
        id: 'lunas',
        value: String(paidOrders.length),
        label: 'Pesanan Lunas',
      },
      {
        id: 'pending',
        value: String(pendingOrders.length),
        label: 'Belum Dibayar',
      },
      {
        id: 'ulasan',
        value: String(reviews.length),
        label: 'Ulasan Ditulis',
      },
      {
        id: 'kontribusi',
        value: formatRupiah(totalContribution),
        label: 'Kontribusi UMKM',
        isMoney: true,
      },
    ];
  }, [orders, reviews]);

  const recentOrders = useMemo(() => orders.slice(0, 4), [orders]);

  const displayedStores = useMemo(() => {
    const sorted = [...stores].sort((a, b) => {
      const aSaved = savedStoreIds.includes(a.id) ? 1 : 0;
      const bSaved = savedStoreIds.includes(b.id) ? 1 : 0;
      return bSaved - aSaved;
    });
    return sorted.slice(0, 4);
  }, [stores, savedStoreIds]);

  const initials = (user?.name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 font-primary text-neutral-500">
        {/* HEADER PROFIL (Live dari PostgreSQL /api/auth/me) */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-primary-500 text-2xl font-bold text-white">
              {initials}
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <h1 className="truncate text-2xl font-bold leading-tight text-primary-500 sm:text-[28px]">
                {user?.name || 'Pengguna DesaKita'}
              </h1>
              <p className="truncate text-body-2 text-neutral-400">
                {user?.email || '-'} &middot; {ROLE_LABELS[user?.role] || 'Pembeli'}
              </p>
              <p className="text-body-3 text-neutral-400">
                Bergabung sejak {formatDate(user?.created_at)}
              </p>
              <div className="pt-1.5 flex flex-wrap gap-2">
                {user?.role === 'admin' ? (
                  <Link to="/dashboard_admin">
                    <Button variant="primary" className="text-body-2!">
                      Dashboard Admin
                    </Button>
                  </Link>
                ) : myStore ? (
                  <Link to="/dashboard_umkm">
                    <Button variant="primary" className="text-body-2!">
                      Toko Saya
                    </Button>
                  </Link>
                ) : (
                  <Link to="/buka-toko">
                    <Button variant="primary" className="text-body-2!">
                      Buka Toko
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
            <Link to="/pengaturanumum">
              <Button variant="outline" className="text-body-2!">
                Ubah Profil
              </Button>
            </Link>
          </div>
        </section>

        {/* 4 KARTU STATISTIK RINGKAS (Data Aktual) */}
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl border border-neutral-200 bg-white p-5"
            >
              <p className="text-body-3 font-medium text-neutral-400">
                {stat.label}
              </p>
              <p
                className={`mt-1.5 font-bold text-primary-500 tabular-nums ${
                  stat.isMoney ? 'text-[19px] leading-7' : 'text-[26px] leading-8'
                }`}
              >
                {loading ? '...' : stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* DUA KOLOM: PESANAN TERKINI & TOKO DESAKITA */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* KOLOM KIRI (7 KOLOM): PESANAN TERKINI */}
          <section className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-body-1 font-bold text-primary-500">
                  Pesanan Terkini
                </h2>
                <p className="text-body-3 text-neutral-400">
                  Riwayat transaksi terbaru Anda dari database DesaKita
                </p>
              </div>
              <Link
                to="/pesanan"
                className="text-body-3 font-semibold text-primary-400 hover:text-primary-500 hover:underline"
              >
                Lihat Semua &rarr;
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-28 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
                <div className="h-28 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
                <p className="text-body-2 font-semibold text-neutral-500">
                  Belum ada pesanan
                </p>
                <p className="mt-1 text-body-3 text-neutral-400">
                  Mulai belanja hasil panen dan produk UMKM desa di halaman Beranda.
                </p>
                <Link
                  to="/beranda"
                  className="mt-4 inline-block rounded-lg bg-primary-400 px-4 py-2 text-body-3 font-semibold text-white hover:bg-primary-500 transition"
                >
                  Jelajahi Produk
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {recentOrders.map((order) => {
                  const statusMeta = STATUS_BADGE[order.payment_status] || {
                    label: order.payment_status,
                    style: 'bg-neutral-100 text-neutral-500',
                  };
                  const firstItem = order.items?.[0];
                  const extraCount = Math.max(0, (order.items?.length || 0) - 1);

                  return (
                    <article
                      key={order.order_code}
                      className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 text-body-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-primary-500">
                            {firstItem?.umkm_name || 'Mitra DesaKita'}
                          </span>
                          <span className="text-neutral-300">&bull;</span>
                          <span className="font-medium text-neutral-400">
                            {order.order_code}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-3 py-0.5 text-[12px] font-semibold ${statusMeta.style}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-body-2 font-semibold text-neutral-500">
                            {firstItem?.product_name || 'Pesanan DesaKita'}
                            {extraCount > 0 ? ` (+${extraCount} produk lainnya)` : ''}
                          </h3>
                          <p className="mt-0.5 text-body-3 text-neutral-400">
                            {formatDate(order.created_at)} &middot; {order.shipping_method}
                          </p>
                        </div>
                        <p className="shrink-0 text-body-2 font-bold text-primary-500 tabular-nums">
                          {formatRupiah(order.total_amount)}
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2 border-t border-neutral-200 pt-3">
                        <Link
                          to="/pesanan"
                          className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-body-3 font-semibold text-primary-500 transition hover:bg-neutral-100"
                        >
                          Lihat Detail
                        </Link>
                        {order.payment_status === 'pending' && (
                          <Link
                            to={`/bayar/${encodeURIComponent(order.order_code)}`}
                            className="rounded-lg bg-primary-400 px-3 py-1.5 text-body-3 font-semibold text-white transition hover:bg-primary-500"
                          >
                            Bayar Sekarang
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* KOLOM KANAN (5 KOLOM): TOKO UMKM DESAKITA */}
          <section className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-body-1 font-bold text-primary-500">
                  Toko UMKM Desa
                </h2>
                <p className="text-body-3 text-neutral-400">
                  Mitra usaha desa aktif di DesaKita
                </p>
              </div>
              <Link
                to="/toko"
                className="text-body-3 font-semibold text-primary-400 hover:text-primary-500 hover:underline"
              >
                Semua ({stores.length})
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-24 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
                <div className="h-24 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
              </div>
            ) : displayedStores.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center text-body-3 text-neutral-400">
                Belum ada data toko UMKM.
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {displayedStores.map((store) => {
                  const isSaved = savedStoreIds.includes(store.id);
                  return (
                    <div
                      key={store.id}
                      className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
                    >
                      <div className="min-w-0">
                        <h3 className="truncate text-body-2 font-bold text-primary-500">
                          {store.name}
                        </h3>
                        <p className="truncate text-body-3 text-neutral-400">
                          {store.village || store.address || 'DesaKita'}
                          {store.district ? `, ${store.district}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 border-t border-neutral-200 pt-3">
                        <Link
                          to={`/toko/${store.slug}`}
                          className="flex-1 rounded-lg border border-neutral-200 bg-white py-1.5 text-center text-body-3 font-semibold text-primary-500 transition hover:bg-neutral-100"
                        >
                          Kunjungi Toko
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleStoreSaved(store.id)}
                          className={`rounded-lg border px-3 py-1.5 text-body-3 font-semibold transition cursor-pointer ${
                            isSaved
                              ? 'border-primary-300 bg-primary-100/25 text-primary-500'
                              : 'border-neutral-200 bg-white text-neutral-400 hover:bg-neutral-100 hover:text-primary-500'
                          }`}
                        >
                          {isSaved ? 'Tersimpan' : 'Simpan'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </UserLayout>
  );
}
