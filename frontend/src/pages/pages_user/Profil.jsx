import React, { useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import SidebarMenu from '../../components/layout/Sidebar';

const Icons = {
  CheckCircle: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Truck: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  ),
  Store: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Heart: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Edit: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Settings: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  ArrowRight: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
};

const STATS = [
  {
    id: 'selesai',
    value: '12',
    label: 'Pesanan Selesai',
    icon: Icons.CheckCircle,
  },
  {
    id: 'dikirim',
    value: '2',
    label: 'Sedang Dikirim',
    icon: Icons.Truck,
  },
  {
    id: 'favorit',
    value: '5',
    label: 'Toko Favorit',
    icon: Icons.Store,
  },
  {
    id: 'kontribusi',
    value: 'Rp 450.000',
    label: 'Kontribusi UMKM',
    icon: Icons.Heart,
    isMoney: true,
  },
];

const RECENT_ORDERS = [
  {
    id: 'INV/20250224/0981',
    store: 'Toko Tani Makmur Bersama',
    status: 'Diperjalanan',
    statusStyle: 'bg-primary-100/45 text-primary-500',
    product: 'Kopi Robusta Pasir Wangi (250gr)',
    detail: 'Jumlah: 2 bungkus • Pengiriman Kurir Desa Express',
    price: 'Rp 76.000',
    note: 'Perkiraan tiba: Besok sore',
    primaryAction: 'Lacak Pesanan',
    image:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'INV/20250225/1102',
    store: 'Nasi Goreng',
    status: 'Dikemas',
    statusStyle: 'bg-neutral-100 text-neutral-500',
    product: 'Nasi Goreng Jawa',
    detail: 'Jumlah: 3 bungkus • Menunggu penjemputan mitra ekspedisi',
    price: 'Rp 45.000',
    note: 'Penjual sedang menyiapkan kemasan aman',
    primaryAction: 'Lacak Pesanan',
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'INV/20250218/0874',
    store: 'Anyaman Bambu Mekar Sari',
    status: 'Selesai',
    statusStyle: 'bg-tertiary-100/35 text-tertiary-400',
    product: 'Wadah Keranjang Anyaman Bambu Alami',
    detail: 'Diterima oleh Budi pada 20 Feb 2025',
    price: 'Rp 120.000',
    note: 'Ulasan telah dikirim (5.0)',
    primaryAction: 'Beli Lagi',
    image:
      'https://images.unsplash.com/photo-1595408076683-5d116b1c5f9b?auto=format&fit=crop&w=200&q=80',
  },
];

const INITIAL_FAVORITE_STORES = [
  {
    id: 'store-1',
    name: 'Toko Tani Makmur Bersama',
    location: 'Desa Sukamaju, Jawa Barat',
    rating: '4.9',
    productCount: '24 Produk',
    saved: true,
    image:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'store-2',
    name: 'Keripik Bu Wardah',
    location: 'Garut, Jawa Barat',
    rating: '4.8',
    productCount: '15 Produk',
    saved: true,
    image:
      'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'store-3',
    name: 'Anyaman Bambu Mekar Sari',
    location: 'Tasikmalaya, Jawa Barat',
    rating: '5.0',
    productCount: '38 Produk',
    saved: true,
    image:
      'https://images.unsplash.com/photo-1595408076683-5d116b1c5f9b?auto=format&fit=crop&w=120&q=80',
  },
];

export default function Profil() {
  const [favoriteStores, setFavoriteStores] = useState(INITIAL_FAVORITE_STORES);

  const toggleStoreSaved = (storeId) => {
    setFavoriteStores((prev) =>
      prev.map((store) =>
        store.id === storeId ? { ...store, saved: !store.saved } : store
      )
    );
  };

  return (
    <div className="min-h-screen bg-neutral-100 font-primary text-neutral-500">
      <Navbar />

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-6 sm:px-8 lg:flex-row lg:items-start lg:gap-8 lg:px-10">
        <div className="w-full shrink-0 lg:w-[260px]">
          <SidebarMenu />
        </div>

        <main className="min-w-0 flex-1">
          <div className="flex flex-col gap-6">
            {/* HEADER PROFIL */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-start">
              <div className="flex items-center gap-4">
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
                  alt="Budi Prasetyo"
                  className="h-20 w-20 shrink-0 rounded-full border border-neutral-200 object-cover sm:h-24 sm:w-24"
                />

                <div className="flex flex-col gap-1.5">
                  <h1 className="text-[28px] font-bold leading-tight text-primary-500 sm:text-heading-3">
                    Budi Prasetyo
                  </h1>
                  <p className="text-body-2 text-neutral-400">
                    Bergabung sejak Jan 2024
                  </p>
                  <div className="pt-1.5">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg bg-primary-400 px-4 py-2 text-body-2 font-semibold text-white transition-colors hover:bg-primary-500 cursor-pointer"
                    >
                      <span>Toko Saya</span>
                      <Icons.ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-start">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-body-2 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                >
                  <Icons.Edit className="h-3.5 w-3.5" />
                  <span>Ubah Profil</span>
                </button>
                <button
                  type="button"
                  aria-label="Pengaturan profil"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-primary-500 cursor-pointer"
                >
                  <Icons.Settings className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* 4 KARTU STATISTIK RINGKAS */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.id}
                    className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`font-bold text-primary-500 ${
                          stat.isMoney
                            ? 'text-[18px] leading-6 tracking-tight'
                            : 'text-heading-3 leading-10'
                        }`}
                      >
                        {stat.value}
                      </p>
                      <p className="truncate text-body-3 font-medium text-neutral-400">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* DUA KOLOM: PESANAN TERKINI & TOKO LANGGANAN */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* KOLOM KIRI (7 KOLOM) */}
              <section className="flex flex-col gap-4 lg:col-span-7">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Pesanan Terkini
                    </h2>
                    <p className="text-body-3 text-neutral-400">
                      Lacak proses pemesanan dan pengiriman barang dari desa
                    </p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-body-3 font-semibold text-primary-400 hover:text-primary-500 cursor-pointer"
                  >
                    <span>Lihat Semua</span>
                    <Icons.ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex flex-col gap-3.5">
                  {RECENT_ORDERS.map((order) => (
                    <article
                      key={order.id}
                      className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 text-body-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Icons.Store className="h-3.5 w-3.5 text-primary-500" />
                          <span className="font-semibold text-primary-500">
                            {order.store}
                          </span>
                          <span className="text-neutral-300">•</span>
                          <span className="font-medium text-neutral-400">
                            {order.id}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-3 py-0.5 text-body-3 font-semibold ${order.statusStyle}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="flex items-start gap-3.5">
                        <img
                          src={order.image}
                          alt={order.product}
                          className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 object-cover"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h3 className="text-body-2 font-semibold text-neutral-500">
                            {order.product}
                          </h3>
                          <p className="text-body-3 text-neutral-400">
                            {order.detail}
                          </p>
                          <p className="pt-0.5 text-body-2 font-bold text-primary-500">
                            {order.price}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3">
                        <span className="text-body-3 text-neutral-400">
                          {order.note}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                          >
                            Rincian
                          </button>
                          <button
                            type="button"
                            className="rounded-lg bg-primary-400 px-3 py-1.5 text-body-3 font-semibold text-white transition-colors hover:bg-primary-500 cursor-pointer"
                          >
                            {order.primaryAction}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* KOLOM KANAN (5 KOLOM) */}
              <section className="flex flex-col gap-4 lg:col-span-5">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Toko Langganan
                    </h2>
                    <p className="text-body-3 text-neutral-400">
                      Pelaku usaha desa yang sering dikunjungi
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-body-3 font-semibold text-primary-400 hover:text-primary-500 cursor-pointer"
                  >
                    Semua ({favoriteStores.length})
                  </button>
                </div>

                <div className="flex flex-col gap-3.5">
                  {favoriteStores.map((store) => (
                    <div
                      key={store.id}
                      className="flex flex-col gap-3.5 rounded-2xl border border-neutral-200 bg-white p-5"
                    >
                      <div className="flex items-start gap-3.5">
                        <img
                          src={store.image}
                          alt={store.name}
                          className="h-12 w-12 shrink-0 rounded-full border border-neutral-200 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-body-2 font-bold text-primary-500">
                            {store.name}
                          </h3>
                          <p className="truncate text-body-3 text-neutral-400">
                            {store.location}
                          </p>
                          <p className="mt-1 text-body-3 text-neutral-400">
                            Rating {store.rating} • {store.productCount}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-neutral-200 pt-3">
                        <button
                          type="button"
                          className="flex-1 rounded-lg border border-neutral-200 bg-white py-1.5 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                        >
                          Kunjungi Toko
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStoreSaved(store.id)}
                          className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-body-3 font-semibold text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-primary-500 cursor-pointer"
                        >
                          {store.saved ? 'Tersimpan' : 'Simpan'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}