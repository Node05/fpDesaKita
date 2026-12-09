import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const FLOW = [
  {
    title: 'Bayar lewat QRIS Otomatis',
    desc: 'Pembeli memindai kode QRIS di halaman checkout DesaKita menggunakan DANA, OVO, ShopeePay, atau m-banking.',
  },
  {
    title: 'Verifikasi Real-Time',
    desc: 'Sistem Midtrans mengonfirmasi pembayaran secara otomatis dan dana langsung masuk ke Rekening Bersama DesaKita.',
  },
  {
    title: 'Penjual Mengirim Pesanan',
    desc: 'Status pesanan berubah menjadi Lunas dan mitra UMKM menyiapkan serta mengirimkan produk ke alamat pembeli.',
  },
  {
    title: 'Dana Diteruskan ke Penjual',
    desc: 'Setelah pesanan diterima dengan baik tanpa kendala, dana escrow dicairkan ke rekening mitra UMKM.',
  },
];

const FAQ = [
  {
    id: 'apa-itu-escrow',
    q: 'Apa itu Transaksi Escrow di DesaKita?',
    a: 'Escrow adalah sistem Rekening Bersama di mana dana pembayaran ditahan sementara oleh DesaKita dan baru diteruskan ke penjual setelah barang diterima dengan baik. Baik pembeli maupun penjual sama-sama terlindungi.',
  },
  {
    id: 'verifikasi-otomatis',
    q: 'Berapa lama pembayaran QRIS terverifikasi?',
    a: 'Pembayaran QRIS terhubung langsung dengan payment gateway Midtrans sehingga status pesanan diperbarui otomatis dalam hitungan detik setelah transfer berhasil. Anda juga bisa menekan tombol Konfirmasi Pembayaran di halaman QRIS untuk mengecek status secara instan.',
  },
  {
    id: 'kenapa-ditahan',
    q: 'Mengapa dana tidak langsung masuk ke rekening penjual?',
    a: 'Agar kedua pihak sama-sama tenang. Pembeli terlindungi jika barang tidak sampai atau tidak sesuai, sedangkan penjual mendapat kepastian bahwa dana pembayaran sudah masuk sebelum mengirim pesanan.',
  },
  {
    id: 'biaya-escrow',
    q: 'Apakah ada biaya tambahan untuk layanan escrow?',
    a: 'Tidak ada. Layanan Rekening Bersama (Escrow) DesaKita saat ini gratis untuk pembeli.',
  },
  {
    id: 'barang-rusak',
    q: 'Bagaimana jika barang rusak atau tidak sesuai saat diterima?',
    a: 'Hubungi penjual melalui Chat DesaKita atau ajukan pengaduan maksimal 2 hari kerja sejak barang diterima beserta foto atau video unboxing. Selama pemeriksaan berlangsung, dana tetap ditahan di Rekening Bersama.',
  },
  {
    id: 'keamanan-pin',
    q: 'Apakah DesaKita pernah meminta PIN, OTP, atau kata sandi?',
    a: 'Tidak pernah. Jangan pernah membagikan PIN, kode OTP, atau kata sandi akun kepada siapa pun, dan lakukan pembayaran hanya melalui halaman checkout QRIS resmi DesaKita.',
  },
];

export default function TransaksiEscrow() {
  const [openId, setOpenId] = useState(FAQ[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredFaq = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FAQ;
    return FAQ.filter(
      (item) =>
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <CareLayout
      title="Transaksi Escrow"
      subtitle="Perlindungan dana pembeli dan penjual melalui Rekening Bersama dengan verifikasi QRIS otomatis."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {!searchQuery && (
        <section className="pb-8">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] text-neutral-400">
            Alur Rekening Bersama
          </h2>
          <ol className="mt-3 divide-y divide-neutral-200 border-t border-b border-neutral-200">
            {FLOW.map((step, index) => (
              <li key={step.title} className="flex items-start gap-4 py-3.5">
                <span className="text-[13px] font-bold text-primary-400 tabular-nums pt-0.5 shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-body-2 font-semibold text-primary-500">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-body-3 text-neutral-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {filteredFaq.length === 0 ? (
        <p className="py-8 text-body-2 text-neutral-400">
          Tidak ditemukan topik yang cocok dengan "{searchQuery}".
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 border-t border-neutral-200">
          {filteredFaq.map((item) => {
            const isOpen = openId === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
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
                    {item.q}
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
                  <p className="pb-5 pr-4 text-body-2 text-neutral-400 leading-7">
                    {item.a}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 pt-6 border-t border-neutral-200 text-body-3 text-neutral-400">
        Baca ketentuan lengkap di{' '}
        <Link to="/syarat-ketentuan" className="font-semibold text-primary-400 hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </CareLayout>
  );
}
