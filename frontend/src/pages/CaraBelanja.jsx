import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';
import { getAuthToken } from '../services/api';

const STEPS = [
  {
    id: 'daftar',
    title: 'Bagaimana cara daftar atau masuk ke DesaKita?',
    short: 'Daftar atau masuk akun',
    text: 'Buat akun dengan nama, email, dan kata sandi. Kalau sudah punya akun, tinggal masuk menggunakan email dan kata sandi yang terdaftar.',
    link: { label: 'Buka halaman daftar', to: '/register', loggedInTo: '/beranda', loggedInLabel: 'Ke beranda' },
  },
  {
    id: 'pilih-produk',
    title: 'Bagaimana cara mencari produk dan toko UMKM?',
    short: 'Pilih produk & toko',
    text: 'Cari lewat kolom pencarian, pilih kategori unggulan, atau lihat daftar toko UMKM. Setiap toko dilengkapi alamat yang bisa dibuka langsung di Google Maps.',
    link: { label: 'Lihat daftar toko', to: '/toko', loggedInTo: '/beranda', loggedInLabel: 'Lihat produk' },
  },
  {
    id: 'keranjang',
    title: 'Bagaimana cara mengatur barang di keranjang?',
    short: 'Masukkan ke keranjang',
    text: 'Tekan tombol keranjang di produk. Di halaman keranjang, barang dikelompokkan per toko dan jumlahnya bisa diubah. Centang barang atau toko yang mau dibayar.',
    link: { label: 'Buka keranjang', to: '/keranjang', loggedInTo: '/keranjang', loggedInLabel: 'Buka keranjang' },
  },
  {
    id: 'alamat-kurir',
    title: 'Bagaimana cara mengisi alamat, pilih kurir, dan pakai voucher?',
    short: 'Alamat, kurir & voucher',
    text: 'Di halaman pembayaran, cek alamat penerima lalu pilih kurir: Kurir Desa / Reguler (Rp 15.000) atau Pengiriman Cepat / Kargo (Rp 30.000). Jika punya kode voucher seperti DESEMBERCERIA atau DESAKITA, masukkan di kolom voucher.',
    link: { label: 'Ke halaman pembayaran', to: '/pembayaran', loggedInTo: '/pembayaran', loggedInLabel: 'Ke halaman pembayaran' },
  },
  {
    id: 'bayar-qris',
    title: 'Bagaimana cara membayar lewat QRIS DesaKita?',
    short: 'Bayar lewat QRIS',
    text: 'Tekan Bayar Sekarang, lalu scan kode QRIS dari aplikasi bank atau e-wallet apa saja (atau tekan Unduh QRIS). Setelah transfer selesai, tekan Saya Sudah Bayar.',
    link: { label: 'Pelajari transaksi escrow', to: '/transaksi-escrow', loggedInTo: '/pesanan', loggedInLabel: 'Lihat pesanan saya' },
  },
  {
    id: 'pantau-pesanan',
    title: 'Bagaimana cara memantau verifikasi dan pengiriman pesanan?',
    short: 'Pantau pesanan',
    text: 'Pembayaran kami cek setiap hari. Dananya ditahan dulu di Rekening Bersama DesaKita dan baru diteruskan ke penjual setelah barang Anda terima. Statusnya bisa dilihat kapan saja di menu Pesanan.',
    link: { label: 'Lihat pesanan saya', to: '/pesanan', loggedInTo: '/pesanan', loggedInLabel: 'Lihat pesanan saya' },
  },
];

export default function CaraBelanja() {
  const isLoggedIn = Boolean(getAuthToken());
  const [openId, setOpenId] = useState(STEPS[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredSteps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STEPS;
    return STEPS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.short.toLowerCase().includes(q) ||
        s.text.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleJump = (id) => {
    setOpenId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <CareLayout
      title="Cara Belanja"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Sub Topik */}
      {!searchQuery && (
        <section className="pb-6">
          <h2 className="text-body-1 font-bold text-primary-500">Sub Topik</h2>
          <ul className="mt-3 space-y-1.5 list-disc pl-5 text-body-2 marker:text-neutral-300">
            {STEPS.map((step) => (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => handleJump(step.id)}
                  className="text-primary-300 hover:text-primary-400 hover:underline text-left cursor-pointer"
                >
                  {step.short}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Daftar Pertanyaan / Langkah Buka-Tutup */}
      {filteredSteps.length === 0 ? (
        <p className="py-8 text-body-2 text-neutral-400">
          Tidak ditemukan topik yang cocok dengan "{searchQuery}".
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 border-t border-neutral-200">
          {filteredSteps.map((step) => {
            const isOpen = openId === step.id;
            const to = isLoggedIn ? step.link.loggedInTo : step.link.to;
            const label = isLoggedIn ? step.link.loggedInLabel : step.link.label;

            return (
              <li key={step.id} id={step.id} className="scroll-mt-24">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : step.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-4 text-left cursor-pointer group"
                >
                  <span
                    className={`text-body-2 font-medium transition ${
                      isOpen
                        ? 'text-primary-500 font-semibold'
                        : 'text-neutral-500 group-hover:text-primary-400'
                    }`}
                  >
                    {step.title}
                  </span>
                  <svg
                    className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-90 text-primary-400' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </button>

                {isOpen && (
                  <div className="pb-5 pr-6 text-body-2 text-neutral-400 leading-7">
                    <p>{step.text}</p>
                    <Link
                      to={to}
                      className="mt-2.5 inline-block font-semibold text-primary-400 hover:underline"
                    >
                      {label} →
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </CareLayout>
  );
}
