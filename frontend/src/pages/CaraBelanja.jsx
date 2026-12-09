import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';
import { getAuthToken } from '../services/api';

const STEPS = [
  {
    id: 'daftar',
    title: 'Bagaimana cara daftar atau masuk ke DesaKita?',
    short: 'Daftar & masuk akun',
    text: 'Buat akun melalui halaman Daftar dengan nama lengkap, email aktif, dan kata sandi. Setelah masuk, Anda juga bisa memperbarui kata sandi dan preferensi notifikasi kapan saja melalui menu Pengaturan.',
    link: { label: 'Buka halaman daftar', to: '/register', loggedInTo: '/pengaturanumum', loggedInLabel: 'Buka pengaturan akun' },
  },
  {
    id: 'pilih-produk',
    title: 'Bagaimana cara mencari produk dan toko UMKM?',
    short: 'Cari produk & toko',
    text: 'Gunakan kolom pencarian di bagian atas dari halaman mana saja, pilih kategori komoditas di Beranda, atau jelajahi daftar Toko UMKM. Setiap toko dilengkapi informasi lokasi yang dapat dibuka langsung di Google Maps.',
    link: { label: 'Lihat daftar toko', to: '/toko', loggedInTo: '/beranda', loggedInLabel: 'Jelajahi produk' },
  },
  {
    id: 'chat-penjual',
    title: 'Bagaimana cara chat langsung dengan penjual sebelum membeli?',
    short: 'Chat langsung penjual',
    text: 'Tekan tombol Chat Penjual di halaman detail produk atau Chat Toko di halaman toko. Percakapan langsung terhubung secara real-time lengkap dengan kartu produk, fitur kirim foto, indikator mengetik, dan status dibaca. Anda juga dapat membuka jendela chat kapan saja melalui ikon chat di pojok kanan bawah.',
    link: { label: 'Lihat daftar toko', to: '/toko', loggedInTo: '/chat', loggedInLabel: 'Buka Chat DesaKita' },
  },
  {
    id: 'keranjang',
    title: 'Bagaimana cara mengatur barang di keranjang?',
    short: 'Kelola keranjang belanja',
    text: 'Tekan tombol tambah ke keranjang pada produk yang diinginkan. Di halaman Keranjang, barang dikelompokkan per toko UMKM sehingga Anda bisa mengatur jumlah, menghapus item dengan konfirmasi aman, dan mencentang produk yang ingin dibayar.',
    link: { label: 'Buka keranjang', to: '/keranjang', loggedInTo: '/keranjang', loggedInLabel: 'Buka keranjang' },
  },
  {
    id: 'alamat-kurir',
    title: 'Bagaimana cara mengisi alamat, memilih kurir, dan memakai voucher?',
    short: 'Alamat, kurir & voucher',
    text: 'Di halaman Pembayaran, periksa nama penerima dan alamat lengkap lalu pilih layanan pengiriman: Kurir Desa / Reguler (Rp 15.000) atau Pengiriman Cepat / Kargo (Rp 30.000). Jika memiliki kode voucher seperti DESEMBERCERIA atau DESAKITA, masukkan sebelum menekan Bayar Sekarang.',
    link: { label: 'Ke halaman pembayaran', to: '/pembayaran', loggedInTo: '/pembayaran', loggedInLabel: 'Ke halaman pembayaran' },
  },
  {
    id: 'bayar-qris',
    title: 'Bagaimana cara membayar lewat QRIS otomatis DesaKita?',
    short: 'Bayar lewat QRIS otomatis',
    text: 'Setelah menekan Bayar Sekarang, Anda akan diarahkan ke halaman checkout QRIS resmi DesaKita yang terhubung langsung dengan Midtrans. Pindai kode QRIS menggunakan DANA, OVO, ShopeePay, atau aplikasi m-banking apa saja (tersedia juga tombol Unduh QR). Status pembayaran dicek otomatis setiap beberapa detik dan langsung berubah menjadi Lunas tanpa perlu unggah bukti transfer — atau tekan Konfirmasi Pembayaran untuk pengecekan instan.',
    link: { label: 'Pelajari transaksi escrow', to: '/transaksi-escrow', loggedInTo: '/pesanan', loggedInLabel: 'Lihat pesanan saya' },
  },
  {
    id: 'pantau-pesanan',
    title: 'Bagaimana cara memantau atau membatalkan pesanan?',
    short: 'Pantau & batalkan pesanan',
    text: 'Pantau status pesanan (Belum Dibayar, Lunas, hingga Dibatalkan) di menu Pesanan. Dana transaksi yang sudah Lunas ditahan aman di Rekening Bersama (Escrow) DesaKita sampai pesanan diterima. Jika pesanan masih Belum Dibayar, Anda dapat membatalkannya sendiri dengan memilih alasan pembatalan.',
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
      subtitle="Panduan lengkap mulai dari mencari produk UMKM, chat penjual, hingga pembayaran QRIS otomatis."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Ringkasan Alur Cepat — Flat Editorial Index */}
      {!searchQuery && (
        <section className="pb-7">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] text-neutral-400">
            Daftar Panduan
          </h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {STEPS.map((step, index) => (
              <button
                key={step.id}
                type="button"
                onClick={() => handleJump(step.id)}
                className="flex items-baseline gap-3 border-b border-neutral-200/80 py-2.5 text-left text-body-2 text-neutral-500 transition hover:text-primary-400 cursor-pointer group"
              >
                <span className="text-[12px] font-semibold text-neutral-400 group-hover:text-primary-400 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-medium truncate">{step.short}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Daftar Pertanyaan Buka-Tutup */}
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
                    className={`text-body-2 transition ${
                      isOpen
                        ? 'text-primary-500 font-semibold'
                        : 'font-medium text-neutral-500 group-hover:text-primary-400'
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
                  <div className="pb-5 pr-4 text-body-2 text-neutral-400 leading-7">
                    <p>{step.text}</p>
                    <Link
                      to={to}
                      className="mt-3 inline-flex items-center gap-1 font-semibold text-primary-400 hover:underline"
                    >
                      <span>{label}</span>
                      <span>&rarr;</span>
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
