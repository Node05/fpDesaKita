import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const CONDITIONS = [
  'Barang yang diterima tidak sesuai dengan pesanan.',
  'Barang rusak atau cacat saat sampai.',
  'Barang berbeda jauh dari deskripsi di halaman produk.',
  'Penjual salah mengirim barang.',
  'Barang sudah kedaluwarsa.',
];

const FAQ = [
  {
    id: 'batas-waktu',
    q: 'Berapa batas waktu pengajuan pengembalian?',
    a: 'Pengaduan diajukan paling lambat 2 hari kerja sejak barang diterima. Hubungi tim DesaKita melalui email halo@desakita.id atau WhatsApp +62 812-3456-7890 dengan menyertakan kode pesanan.',
  },
  {
    id: 'bukti',
    q: 'Bukti apa saja yang perlu dilampirkan?',
    a: 'Sertakan kode pesanan, foto kondisi produk dan kemasan, serta video unboxing tanpa jeda jika ada. Tidak adanya video unboxing tidak otomatis menghilangkan hak pengaduan; bukti lain tetap dipertimbangkan.',
  },
  {
    id: 'proses-dana',
    q: 'Bagaimana proses pemeriksaan dan pengembalian dana?',
    a: 'Tim DesaKita memeriksa bukti dari pembeli dan penjual. Selama pemeriksaan, dana tetap ditahan di Rekening Bersama. Jika memenuhi syarat, dana dikembalikan lewat transfer sesuai konfirmasi tim DesaKita.',
  },
  {
    id: 'batal-belum-bayar',
    q: 'Apakah pesanan yang belum dibayar bisa dibatalkan sendiri?',
    a: 'Bisa. Selama status pesanan masih Belum Dibayar, kamu bisa langsung menekan tombol Batalkan di menu Pesanan Saya.',
  },
];

export default function JaminanPengembalian() {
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
      title="Jaminan Pengembalian"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {!searchQuery && (
        <section className="pb-6">
          <h2 className="text-body-1 font-bold text-primary-500">
            Kondisi yang Dapat Diajukan
          </h2>
          <ul className="mt-3 space-y-1.5 list-disc pl-5 text-body-2 text-neutral-500 leading-7 marker:text-neutral-300">
            {CONDITIONS.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ul>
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
        Pengaduan dapat dikirim ke{' '}
        <a href="mailto:halo@desakita.id" className="text-primary-400 hover:underline">
          halo@desakita.id
        </a>{' '}
        atau WhatsApp +62 812-3456-7890. Lihat juga Pasal 7{' '}
        <Link to="/syarat-ketentuan" className="text-primary-400 hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </CareLayout>
  );
}
