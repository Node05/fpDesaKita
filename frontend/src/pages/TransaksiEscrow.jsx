import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const FLOW = [
  'Pembeli membayar lewat QRIS ke Rekening Bersama DesaKita (uang tidak langsung masuk ke penjual).',
  'Tim DesaKita memeriksa mutasi rekening setiap hari; pesanan berstatus Menunggu Verifikasi.',
  'Setelah terverifikasi, status berubah menjadi Lunas dan penjual menyiapkan pengiriman.',
  'Setelah barang diterima pembeli dengan baik, dana diteruskan ke rekening penjual.',
];

const FAQ = [
  {
    id: 'apa-itu-escrow',
    q: 'Apa itu Transaksi Escrow di DesaKita?',
    a: 'Escrow artinya uang pembeli ditahan sementara oleh DesaKita di Rekening Bersama dan baru diteruskan ke penjual setelah barang diterima. Pembeli dan penjual sama-sama terlindungi.',
  },
  {
    id: 'kenapa-ditahan',
    q: 'Kenapa pembayaran tidak langsung masuk ke penjual?',
    a: 'Supaya kedua pihak sama-sama aman. Pembeli tidak kehilangan uang kalau barang tidak sampai, dan penjual tahu pembayarannya sudah ada sebelum mengirim.',
  },
  {
    id: 'biaya-escrow',
    q: 'Apakah ada biaya tambahan untuk layanan escrow?',
    a: 'Tidak ada. Biaya layanan Rekening Bersama saat ini gratis untuk pembeli.',
  },
  {
    id: 'lama-verifikasi',
    q: 'Berapa lama pembayaran diverifikasi?',
    a: 'Tim kami mengecek mutasi setiap hari. Kamu bisa memantau status terbaru kapan saja di menu Pesanan.',
  },
  {
    id: 'barang-rusak',
    q: 'Bagaimana kalau barang rusak atau tidak sesuai?',
    a: 'Ajukan pengaduan maksimal 2 hari kerja sejak barang diterima beserta foto atau video unboxing. Dana tetap ditahan sampai pemeriksaan selesai.',
  },
  {
    id: 'keamanan-pin',
    q: 'Apakah DesaKita pernah meminta PIN atau OTP?',
    a: 'Tidak pernah. Jangan bagikan PIN, OTP, atau kata sandi kepada siapa pun, dan hanya transfer lewat kode QRIS resmi DesaKita.',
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
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {!searchQuery && (
        <section className="pb-6">
          <h2 className="text-body-1 font-bold text-primary-500">Alur Rekening Bersama</h2>
          <ol className="mt-3 space-y-2 list-decimal pl-5 text-body-2 text-neutral-500 leading-7 marker:text-neutral-400">
            {FLOW.map((item) => (
              <li key={item} className="pl-1">
                {item}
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
                    className={`text-body-2 font-medium transition ${
                      isOpen
                        ? 'text-primary-500 font-semibold'
                        : 'text-neutral-500 group-hover:text-primary-400'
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
                  <p className="pb-5 pr-6 text-body-2 text-neutral-400 leading-7">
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
        <Link to="/syarat-ketentuan" className="text-primary-400 hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </CareLayout>
  );
}
