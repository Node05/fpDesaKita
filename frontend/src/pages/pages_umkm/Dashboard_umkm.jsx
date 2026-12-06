import React, { useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import SidebarMenu from '../../components/layout/Sidebar';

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
};

const QUICK_ACTIONS = [
  {
    id: 'tambah-produk',
    label: 'Tambah Produk',
    desc: 'Input stok & harga panen',
    icon: Icons.Plus,
  },
  {
    id: 'jam-buka',
    label: 'Jam Operasional',
    desc: 'Atur jadwal terima order',
    icon: Icons.Clock,
  },
  {
    id: 'cetak-resi',
    label: 'Cetak Label Resi',
    desc: '8 pesanan siap cetak',
    icon: Icons.Printer,
  },
  {
    id: 'bantuan',
    label: 'Bantuan BUMDes',
    desc: 'Kang Danu • Pendamping',
    icon: Icons.HelpCircle,
  },
];

const INITIAL_ORDERS = [
  {
    id: '#DK-2409-081',
    timeAgo: '10 mnt lalu',
    product: 'Madu Hutan Liar Sumbawa (500ml) × 2 botol',
    destination: 'Ibu Ratna Dewi • Jakarta Selatan (Ekspedisi BUMDes-JNE)',
    total: 'Rp 310.000',
    status: 'Perlu Diproses',
    image:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '#DK-2409-079',
    timeAgo: '35 mnt lalu',
    product: 'Beras Pandan Wangi Organik Sukamaju (5kg) × 4 karung',
    destination: 'Restoran Dapur Sunda • Bandung Wetan (Armada BUMDes)',
    total: 'Rp 380.000',
    status: 'Siap Kirim',
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '#DK-2409-074',
    timeAgo: '2 jam lalu',
    product: 'Gula Aren Cetak Murni Nira Asli (1kg) × 5 bungkus',
    destination: 'Bpk. Hendro • Semarang Tengah (J&T Cargo)',
    total: 'Rp 175.000',
    status: 'Siap Kirim',
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80',
  },
];

const WEEKLY_SALES = [
  { day: 'Sen', amount: 'Rp 1,8 jt', height: 'h-10' },
  { day: 'Sel', amount: 'Rp 2,1 jt', height: 'h-12' },
  { day: 'Rab', amount: 'Rp 1,5 jt', height: 'h-9' },
  { day: 'Kam', amount: 'Rp 2,3 jt', height: 'h-14' },
  { day: 'Jum', amount: 'Rp 2,6 jt', height: 'h-16' },
  { day: 'Sab', amount: 'Rp 3,1 jt', height: 'h-20', peak: true },
  { day: 'Min', amount: 'Rp 1,6 jt', height: 'h-9' },
];

export default function DashboardUmkmPage() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [pickupConfirmed, setPickupConfirmed] = useState(false);

  const handleToggleOrderStatus = (id) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === id
          ? {
              ...order,
              status:
                order.status === 'Perlu Diproses'
                  ? 'Siap Kirim'
                  : 'Selesai Dikemas',
            }
          : order
      )
    );
  };

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500">
      <Navbar />

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-6 sm:px-8 lg:flex-row lg:items-start lg:gap-8 lg:px-10">
        <div className="w-full shrink-0 lg:w-[260px]">
          <SidebarMenu />
        </div>

        {/* AREA KONTEN UTAMA */}
        <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
          <div className="mx-auto flex max-w-[1060px] flex-col gap-7">
            {/* HEADER HALAMAN (SELARAS DENGAN KERANJANG & PEMBAYARAN) */}
            <header className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                  alt="Pak Hafid"
                  className="h-14 w-14 rounded-full border border-neutral-200 object-cover"
                />
                <div>
                  <h1 className="text-[28px] font-bold leading-tight text-primary-500 sm:text-[32px]">
                    Selamat datang kembali, Pak Hafid
                  </h1>
                  <p className="mt-1 text-body-2 text-neutral-400">
                    Nasi Gurih Dua Putra • ID Mitra{' '}
                    <span className="font-semibold text-neutral-500">
                      DS-SKM-8821
                    </span>
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-tertiary-100/35 px-3.5 py-1.5 text-body-3 font-semibold text-tertiary-400">
                <span className="h-2 w-2 rounded-full bg-tertiary-300" />
                Toko Buka
              </span>
            </header>

            {/* 4 KARTU RINGKASAN */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5">
                <span className="text-body-3 font-medium text-neutral-400">
                  Pendapatan Bulan Ini
                </span>
                <p className="my-2.5 text-[24px] font-bold tracking-tight text-primary-500">
                  Rp 14.850.000
                </p>
                <p className="text-body-3 text-tertiary-400">
                  +18,5% dari bulan lalu • Rata-rata Rp 495rb/hari
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5">
                <span className="text-body-3 font-medium text-neutral-400">
                  Pesanan Perlu Diproses
                </span>
                <div className="my-2.5 flex items-baseline gap-2">
                  <span className="text-[24px] font-bold tracking-tight text-primary-500">
                    8
                  </span>
                  <span className="text-body-3 text-neutral-400">pesanan</span>
                </div>
                <p className="text-body-3 text-neutral-400">
                  6 siap kemas • 2 menunggu kurir
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5">
                <span className="text-body-3 font-medium text-neutral-400">
                  Produk Aktif
                </span>
                <div className="my-2.5 flex items-baseline gap-2">
                  <span className="text-[24px] font-bold tracking-tight text-primary-500">
                    24
                  </span>
                  <span className="text-body-3 text-neutral-400">komoditas</span>
                </div>
                <p className="text-body-3 text-neutral-400">
                  Semua stok tersedia • 5 kelompok tani
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5">
                <span className="text-body-3 font-medium text-neutral-400">
                  Saldo Escrow Siap Cair
                </span>
                <p className="my-2.5 text-[24px] font-bold tracking-tight text-primary-500">
                  Rp 96.250.000
                </p>
                <button
                  type="button"
                  onClick={() => alert('Proses pencairan saldo escrow')}
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-primary-400 px-3.5 py-1.5 text-body-3 font-semibold text-white transition-colors hover:bg-primary-500 cursor-pointer"
                >
                  <span>Tarik Saldo</span>
                  <Icons.ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>

            {/* AKSI CEPAT */}
            <section className="flex flex-col gap-3">
              <h2 className="text-body-1 font-bold text-primary-500">
                Aksi Cepat
              </h2>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      className="flex items-center gap-3.5 rounded-2xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-primary-300 hover:bg-neutral-100/50 cursor-pointer"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-body-2 font-semibold text-primary-500">
                          {action.label}
                        </p>
                        <p className="text-body-3 text-neutral-400">
                          {action.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* GRID KONTEN: PESANAN MASUK & RINGKASAN */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* KOLOM KIRI */}
              <div className="flex flex-col gap-5 lg:col-span-7">
                <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-4 flex items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                    <div>
                      <h2 className="text-body-1 font-bold text-primary-500">
                        Pesanan Masuk
                      </h2>
                      <p className="text-body-3 text-neutral-400">
                        Kemas pesanan sebelum jadwal jemput kurir
                      </p>
                    </div>
                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-body-3 font-semibold text-primary-500">
                      8 aktif
                    </span>
                  </div>

                  <div className="flex flex-col divide-y divide-neutral-200">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3.5">
                          <img
                            src={order.image}
                            alt={order.product}
                            className="h-14 w-14 shrink-0 rounded-xl border border-neutral-200 object-cover"
                          />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-body-3">
                              <span className="font-semibold text-primary-400">
                                {order.id}
                              </span>
                              <span className="text-neutral-400">
                                • {order.timeAgo}
                              </span>
                            </div>
                            <p className="text-body-2 font-semibold text-neutral-500">
                              {order.product}
                            </p>
                            <p className="flex items-center gap-1 text-body-3 text-neutral-400">
                              <Icons.MapPin className="h-3.5 w-3.5 shrink-0" />
                              <span>{order.destination}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <span className="text-body-2 font-bold text-primary-500">
                            {order.total}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleOrderStatus(order.id)}
                            className={`rounded-lg px-3 py-1.5 text-body-3 font-semibold transition-colors cursor-pointer ${
                              order.status === 'Perlu Diproses'
                                ? 'bg-primary-400 text-white hover:bg-primary-500'
                                : 'bg-tertiary-100/35 text-tertiary-400'
                            }`}
                          >
                            {order.status}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4 text-body-3">
                    <span className="text-neutral-400">
                      Menampilkan 3 dari 8 pesanan aktif
                    </span>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-semibold text-primary-400 hover:text-primary-500 cursor-pointer"
                    >
                      <span>Lihat Semua</span>
                      <Icons.ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </section>

                {/* JADWAL PICK-UP KURIR */}
                <section className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                      <Icons.Truck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        Jadwal Pick-up Kurir BUMDes • 15:30 WIB
                      </p>
                      <p className="text-body-3 text-neutral-400">
                        Sisa waktu kemas sekitar 2 jam 15 menit
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPickupConfirmed((prev) => !prev)}
                    className={`shrink-0 rounded-lg px-3.5 py-2 text-body-3 font-semibold transition-colors cursor-pointer ${
                      pickupConfirmed
                        ? 'bg-tertiary-300 text-white hover:bg-tertiary-400'
                        : 'border border-neutral-200 bg-white text-primary-500 hover:bg-neutral-100'
                    }`}
                  >
                    {pickupConfirmed ? 'Titik Siap' : 'Konfirmasi Titik'}
                  </button>
                </section>
              </div>

              {/* KOLOM KANAN */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                {/* RINGKASAN PENJUALAN 7 HARI */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-4 border-b border-neutral-200 pb-3">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Penjualan 7 Hari Terakhir
                    </h2>
                    <p className="text-body-3 text-neutral-400">
                      Produk terlaris: Nasi Gurih Original
                    </p>
                  </div>

                  <div className="flex h-28 items-end justify-between gap-2 pt-2">
                    {WEEKLY_SALES.map((item) => (
                      <div
                        key={item.day}
                        className="flex flex-1 flex-col items-center gap-1.5"
                      >
                        <div
                          title={`${item.day}: ${item.amount}`}
                          className={`w-full max-w-[24px] rounded-t transition-colors ${
                            item.height
                          } ${
                            item.peak
                              ? 'bg-primary-500'
                              : 'bg-primary-100 hover:bg-primary-200'
                          }`}
                        />
                        <span className="text-body-3 text-neutral-400">
                          {item.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* PANDUAN PENGEMASAN */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <h2 className="mb-3 border-b border-neutral-200 pb-3 text-body-1 font-bold text-primary-500">
                    Standar Pengemasan BUMDes
                  </h2>

                  <ul className="space-y-3 text-body-3 text-neutral-400">
                    <li>
                      <span className="font-semibold text-neutral-500">
                        Produk kering & kemasan:{' '}
                      </span>
                      Lapisi bubble wrap dan gunakan kardus yang rapat agar aman selama pengiriman.
                    </li>
                    <li>
                      <span className="font-semibold text-neutral-500">
                        Hasil panen segar:{' '}
                      </span>
                      Gunakan kemasan berlubang sirkulasi udara agar tidak mudah layu.
                    </li>
                  </ul>

                  <p className="mt-4 border-t border-neutral-200 pt-3 text-body-3 text-tertiary-400">
                    Dana pembeli ditahan aman di Rekening Bersama DesaKita hingga pesanan diterima.
                  </p>
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}