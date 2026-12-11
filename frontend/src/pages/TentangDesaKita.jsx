import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';
import node5Logo from '../assets/Node5.png';

// Lengkapi nama, peran, deskripsi, atau tambahkan URL/import foto anggota tim Node5 di sini
const node5Team = [
  {
    name: 'Anggota 1',
    role: 'Project Lead',
    photo: '',
    note: 'Koordinasi fitur dan arah pengembangan DesaKita.',
  },
  {
    name: 'Anggota 2',
    role: 'Frontend Developer',
    photo: '',
    note: 'Pengembangan antarmuka pengguna dengan React.',
  },
  {
    name: 'Anggota 3',
    role: 'Backend Developer',
    photo: '',
    note: 'Perancangan API, autentikasi, dan logika server.',
  },
  {
    name: 'Anggota 4',
    role: 'Database Engineer',
    photo: '',
    note: 'Perancangan skema PostgreSQL dan integrasi data.',
  },
  {
    name: 'Anggota 5',
    role: 'UI/UX Designer',
    photo: '',
    note: 'Penyusunan desain visual dan alur pengalaman pengguna.',
  },
];

const faqCategories = ['Semua', 'Umum', 'Pembeli', 'UMKM'];

const faqList = [
  {
    category: 'Umum',
    question: 'Apa itu DesaKita?',
    answer:
      'DesaKita adalah marketplace digital desa untuk membantu pelaku UMKM, petani, peternak, pengrajin, dan penyedia jasa lokal memasarkan produknya secara langsung ke pembeli.',
  },
  {
    category: 'Umum',
    question: 'Siapa yang mengembangkan proyek DesaKita?',
    answer:
      'DesaKita dikembangkan oleh Node5 selaku tim development di balik perencanaan, desain, hingga implementasi sistemnya.',
  },
  {
    category: 'Pembeli',
    question: 'Bagaimana cara mulai berbelanja di DesaKita?',
    answer:
      'Buat akun terlebih dahulu melalui halaman Daftar, lalu masuk ke akun Anda. Setelah itu Anda bisa mencari produk di halaman Beranda dan memasukkannya ke keranjang.',
  },
  {
    category: 'Pembeli',
    question: 'Apakah toko dan produk yang tampil sudah melalui pengecekan?',
    answer:
      'Ya. Data UMKM dan produk yang tampil di katalog melewati tahap verifikasi serta moderasi terlebih dahulu sebelum dipublikasikan.',
  },
  {
    category: 'Pembeli',
    question: 'Bagaimana cara menghubungi penjual sebelum membeli?',
    answer:
      'Kamu bisa langsung menekan tombol Chat Penjual di halaman produk atau Chat Toko di halaman toko, atau membuka ikon chat di pojok kanan bawah. Fitur Chat DesaKita berjalan real-time dan mendukung kirim gambar serta kartu produk.',
  },
  {
    category: 'Pembeli',
    question: 'Apakah pembayaran QRIS langsung terverifikasi otomatis?',
    answer:
      'Ya. Pembayaran QRIS di DesaKita terhubung langsung dengan Midtrans dan mendukung DANA, OVO, ShopeePay, serta seluruh aplikasi m-banking. Status pesanan otomatis berubah menjadi Lunas setelah pembayaran berhasil.',
  },
  {
    category: 'Pembeli',
    question: 'Bagaimana cara mengganti kata sandi akun saya?',
    answer:
      'Buka menu Pengaturan di sidebar, pilih tab Keamanan, lalu masukkan kata sandi saat ini dan kata sandi baru Anda.',
  },
  {
    category: 'UMKM',
    question: 'Bagaimana cara mendaftar sebagai pelaku UMKM?',
    answer:
      'Setiap pengguna cukup mendaftar sebagai akun user biasa terlebih dahulu. Pengajuan buka toko UMKM dilakukan langsung dari halaman Profil atau Pengaturan akun setelah login.',
  },
  {
    category: 'UMKM',
    question: 'Apakah membuka toko UMKM di DesaKita berbayar?',
    answer:
      'Tidak. Pendaftaran akun dan pengajuan toko UMKM tidak dikenakan biaya pendaftaran.',
  },
];

const TEAM_THEMES = [
  { card: 'border-blue-100 bg-blue-50/40', role: 'text-blue-600' },
  { card: 'border-emerald-100 bg-emerald-50/40', role: 'text-emerald-600' },
  { card: 'border-amber-100 bg-amber-50/40', role: 'text-amber-600' },
  { card: 'border-violet-100 bg-violet-50/40', role: 'text-violet-600' },
  { card: 'border-rose-100 bg-rose-50/40', role: 'text-rose-600' },
];

export default function TentangDesaKita() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [openIndex, setOpenIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqList.filter((item) => {
      const matchCat =
        activeCategory === 'Semua' || item.category === activeCategory;
      const matchSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleToggleFaq = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <CareLayout
      title="Tentang DesaKita"
      subtitle="Mengenal visi marketplace UMKM desa, tim pengembang Node5, dan jawaban atas pertanyaan umum."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Ringkasan & Logo Node5 */}
      {!searchQuery && (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-8 border-b border-neutral-200">
            <div className="lg:col-span-8">
              <h2 className="text-xl sm:text-2xl font-bold text-primary-500 leading-snug tracking-tight">
                Menghubungkan produk UMKM desa dengan pembeli secara langsung.
              </h2>
              <p className="mt-3 text-body-2 text-neutral-500 leading-7">
                DesaKita adalah platform marketplace digital yang dibangun oleh{' '}
                <strong className="font-semibold text-neutral-500">Node5</strong> selaku
                tim development di baliknya. Platform ini dirancang untuk memudahkan warga
                desa, petani, dan pelaku UMKM memasarkan produk serta jasanya secara lebih
                luas.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-5 text-body-2">
                <Link
                  to="/beranda"
                  className="font-semibold text-primary-400 hover:underline"
                >
                  Lihat Katalog Produk →
                </Link>
                <a
                  href="#faq"
                  className="text-neutral-400 hover:text-primary-400 hover:underline"
                >
                  Pertanyaan Umum (FAQ)
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex items-center justify-center">
              <img
                src={node5Logo}
                alt="Logo Tim Development Node5"
                className="w-full max-w-[200px] h-auto object-contain"
              />
            </div>
          </section>

          {/* Tim Development Node5 */}
          <section className="py-8 border-b border-neutral-200">
            <h2 className="text-lg font-bold text-primary-500">
              Tim Development Node5
            </h2>
            <p className="mt-2 text-body-2 text-neutral-400 leading-7">
              Proyek ini lahir dari kebutuhan sederhana: banyak produk unggulan desa
              memiliki kualitas bagus, tetapi belum punya ruang digital yang rapi untuk
              menampilkan katalog, profil usaha, dan kontak penjual. Node5 membangun
              DesaKita mulai dari riset kebutuhan pengguna, desain antarmuka, struktur
              basis data, hingga integrasi layanan backend.
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {node5Team.map((member, idx) => {
                const theme = TEAM_THEMES[idx % TEAM_THEMES.length];
                return (
                  <div
                    key={idx}
                    className={`flex flex-col rounded-2xl border p-3 text-center transition hover:-translate-y-0.5 ${theme.card}`}
                  >
                    <div className="w-full aspect-[4/3] rounded-xl bg-white border border-slate-200/70 overflow-hidden flex items-center justify-center text-slate-400 text-body-3 font-medium">
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>Foto {member.name}</span>
                      )}
                    </div>
                    <h3 className="mt-2.5 text-body-2 font-bold text-slate-900">
                      {member.name}
                    </h3>
                    <p className={`text-[12px] font-semibold ${theme.role}`}>
                      {member.role}
                    </p>
                    <p className="mt-1 text-[11.5px] text-slate-500 leading-relaxed">
                      {member.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* FAQ */}
      <section id="faq" className={searchQuery ? '' : 'pt-8 scroll-mt-24'}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-primary-500">Pertanyaan Umum</h2>

          <div className="flex flex-wrap gap-2">
            {faqCategories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    setOpenIndex(0);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-cyan-50 hover:text-cyan-700'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <p className="py-8 text-body-2 text-neutral-400">
            Tidak ditemukan pertanyaan yang cocok dengan "{searchQuery}".
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-200 border-t border-neutral-200">
            {filteredFaqs.map((item, idx) => {
              const isOpen = Boolean(searchQuery.trim()) || openIndex === idx;
              return (
                <li key={item.question}>
                  <button
                    type="button"
                    onClick={() => handleToggleFaq(idx)}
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
                      {item.question}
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
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m8.25 4.5 7.5 7.5-7.5 7.5"
                      />
                    </svg>
                  </button>
                  {isOpen && (
                    <p className="pb-5 pr-6 text-body-2 text-neutral-400 leading-7">
                      {item.answer}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </CareLayout>
  );
}
