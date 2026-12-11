import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const SECTIONS = [
  {
    id: 'data-dikumpulkan',
    title: '1. Data yang kami kumpulkan',
    items: [
      'Data akun: nama lengkap, alamat email, dan kata sandi (disimpan dalam bentuk terenkripsi/bcrypt hash, bukan teks asli).',
      'Data pesanan: nama penerima, nomor telepon, alamat pengiriman, daftar barang, total tagihan, status pembayaran QRIS Midtrans, serta alasan pembatalan jika pesanan dibatalkan.',
      'Data percakapan: pesan teks, konteks produk, dan lampiran gambar yang dikirim melalui fitur Chat DesaKita untuk memfasilitasi komunikasi pembeli dan penjual.',
      'Data keamanan: catatan percobaan login dan preferensi notifikasi akun untuk melindungi sistem dari penyalahgunaan serta serangan brute-force.',
      'Data di perangkatmu: isi keranjang, preferensi notifikasi, dan token masuk disimpan di browser agar tidak perlu login ulang setiap kali.',
    ],
  },
  {
    id: 'penggunaan-data',
    title: '2. Untuk apa data dipakai',
    items: [
      'Membuat, mengelola, dan mengamankan akun pengguna serta portal admin.',
      'Memproses pesanan, memverifikasi pembayaran QRIS secara otomatis, dan mengatur pengiriman.',
      'Menyediakan fitur chat real-time antara pembeli dan mitra UMKM.',
      'Mengevaluasi alasan pembatalan dan pengaduan untuk meningkatkan kualitas layanan.',
      'Menjaga keamanan platform, mendeteksi spam, dan mencegah akses tidak sah.',
    ],
  },
  {
    id: 'berbagi-data',
    title: '3. Dengan siapa data dibagikan',
    items: [
      'Penjual menerima nama, nomor telepon, dan alamat penerima hanya untuk pesanan yang kamu buat di tokonya, serta isi percakapan chat yang berlangsung langsung dengannya.',
      'Penyedia gerbang pembayaran (Midtrans) memproses data transaksi yang diperlukan untuk verifikasi pembayaran QRIS.',
      'Jasa pengiriman menerima data penerima agar paket bisa sampai ke alamat tujuan.',
      'Pihak berwenang hanya jika diwajibkan oleh hukum. Kami tidak menjual data pribadimu kepada siapa pun.',
    ],
  },
  {
    id: 'keamanan-data',
    title: '4. Keamanan data',
    items: [
      'Akses ke akun dilindungi kata sandi terenkripsi dan token autentikasi (JWT). Kamu dapat mengganti kata sandi kapan saja di menu Pengaturan.',
      'Setiap percakapan di Chat DesaKita dilindungi validasi keanggotaan sehingga hanya pembeli dan penjual terkait yang dapat membacanya.',
      'Akses administrator dilindungi jalur login terpisah dengan CAPTCHA, verifikasi OTP 2 langkah, dan penguncian otomatis anti-brute-force.',
      'DesaKita tidak pernah meminta PIN, kode OTP perbankan, atau kata sandi lewat pesan, telepon, maupun email.',
    ],
  },
  {
    id: 'hak-data',
    title: '5. Hak kamu atas data',
    items: [
      'Meminta salinan, memperbarui, atau menghapus data pribadimu.',
      'Menutup akun lewat kanal bantuan resmi.',
      'Catatan transaksi tertentu bisa tetap disimpan sesuai kebutuhan audit dan ketentuan hukum.',
    ],
  },
  {
    id: 'perubahan',
    title: '6. Perubahan kebijakan',
    items: [
      'Kebijakan ini bisa diperbarui sewaktu-waktu. Tanggal pembaruan terakhir selalu tercantum di bagian atas halaman.',
    ],
  },
];

const PRIVACY_DOTS = [
  'bg-rose-500',
  'bg-blue-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-cyan-500',
];

export default function KebijakanPrivasi() {
  const [openId, setOpenId] = useState(SECTIONS[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(q) ||
        sec.items.some((it) => it.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <CareLayout
      title="Kebijakan Privasi"
      subtitle="Penjelasan transparan mengenai pengumpulan, penggunaan, dan perlindungan data pribadi Anda di DesaKita."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <p className="pb-5 text-body-3 text-neutral-400">
        Terakhir diperbarui: 9 Desember 2026 • Melengkapi{' '}
        <Link to="/syarat-ketentuan" className="text-primary-400 hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>

      {filteredSections.length === 0 ? (
        <p className="py-8 text-body-2 text-neutral-400">
          Tidak ditemukan topik yang cocok dengan "{searchQuery}".
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {filteredSections.map((sec, idx) => {
            const isOpen = Boolean(searchQuery.trim()) || openId === sec.id;
            const dotColor = PRIVACY_DOTS[idx % PRIVACY_DOTS.length];
            return (
              <li key={sec.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : sec.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-4 text-left cursor-pointer group"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`} />
                    <span
                      className={`text-body-2 transition ${
                        isOpen
                          ? 'text-primary-500 font-semibold'
                          : 'font-medium text-slate-700 group-hover:text-primary-400'
                      }`}
                    >
                      {sec.title}
                    </span>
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
                  <ul className="pb-5 pr-4 space-y-2 list-disc pl-5 text-body-2 text-neutral-400 leading-7 marker:text-neutral-300">
                    {sec.items.map((text) => (
                      <li key={text} className="pl-1">
                        {text}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 pt-6 border-t border-neutral-200 text-body-3 text-neutral-400">
        Pertanyaan soal data pribadi? Hubungi{' '}
        <a href="mailto:halo@desakita.id" className="text-primary-400 hover:underline">
          halo@desakita.id
        </a>
        .
      </p>
    </CareLayout>
  );
}
