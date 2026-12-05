import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import node5Logo from '../assets/node5logo.png';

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

export default function TentangDesaKita() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredFaqs =
    activeCategory === 'Semua'
      ? faqList
      : faqList.filter((item) => item.category === activeCategory);

  const handleToggleFaq = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Editorial Split */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <p className="text-body-2 font-bold text-tertiary-300 tracking-wide">
                Tentang DesaKita
              </p>

              <h1 className="mt-3 text-3xl sm:text-heading-2 md:text-heading-1 font-bold text-primary-500 leading-[1.15] tracking-tight">
                Menghubungkan produk UMKM desa dengan pembeli secara langsung.
              </h1>

              <p className="mt-5 text-body-1 text-neutral-400 leading-relaxed max-w-2xl">
                DesaKita adalah proyek platform marketplace digital yang dibangun oleh{' '}
                <span className="font-bold text-neutral-500">Node5</span> selaku tim
                development di baliknya. Platform ini dirancang untuk memudahkan warga
                desa, petani, dan pelaku UMKM memperkenalkan produk serta jasanya
                secara lebih luas.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  to="/beranda"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-2 font-bold transition"
                >
                  Lihat Katalog Produk
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                    />
                  </svg>
                </Link>

                <a
                  href="#faq"
                  className="text-body-2 font-bold text-primary-400 hover:text-primary-500 underline underline-offset-4 transition"
                >
                  Pertanyaan Umum (FAQ)
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl bg-neutral-100 border border-neutral-200">
                <img
                  src={node5Logo}
                  alt="Produk dan aktivitas UMKM DesaKita"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Cerita Proyek & Tim Node5 */}
        <section className="w-full bg-neutral-100/70 border-y border-neutral-200 py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-4">
                <h2 className="text-2xl sm:text-heading-3 font-bold text-primary-500 tracking-tight">
                  Tim Development Node5
                </h2>
                <p className="mt-2 text-body-2 text-neutral-400 leading-relaxed">
                  Tim di balik perancangan, desain, dan pengembangan DesaKita.
                </p>
              </div>

              <div className="lg:col-span-8 space-y-4 text-body-1 text-neutral-400 leading-relaxed">
                <p>
                  Proyek ini lahir dari kebutuhan sederhana: banyak produk unggulan desa
                  punya kualitas bagus, tapi belum punya ruang digital yang rapi untuk
                  menampilkan katalog, profil usaha, dan kontak penjual.
                </p>
                <p>
                  Sebagai tim development,{' '}
                  <span className="font-bold text-neutral-500">Node5</span> membangun
                  DesaKita dari nol—mulai dari riset kebutuhan pengguna, perancangan
                  antarmuka, struktur basis data, hingga integrasi layanan backend.
                  Kamu bisa menambahkan cerita atau detail proyek lainnya di bagian ini.
                </p>
              </div>
            </div>

            {/* Daftar Anggota Tim */}
            <div className="mt-12 pt-10 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {node5Team.map((member, idx) => (
                <div key={idx} className="flex flex-col">
                  <div className="w-full aspect-[4/3] rounded-xl bg-white border border-neutral-200 overflow-hidden flex items-center justify-center text-neutral-300 text-body-2 font-semibold">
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

                  <h3 className="mt-3.5 text-body-1 font-bold text-neutral-500">
                    {member.name}
                  </h3>
                  <p className="text-body-3 font-semibold text-tertiary-300">
                    {member.role}
                  </p>
                  <p className="mt-1.5 text-body-3 text-neutral-400 leading-relaxed">
                    {member.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Editorial 2 Kolom */}
        <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Kolom Kiri Sticky */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <h2 className="text-2xl sm:text-heading-3 font-bold text-primary-500 tracking-tight">
                Pertanyaan Umum
              </h2>
              <p className="mt-3 text-body-2 text-neutral-400 leading-relaxed">
                Hal-hal yang paling sering ditanyakan seputar penggunaan DesaKita,
                baik untuk pembeli maupun pelaku UMKM.
              </p>

              {/* Tab Filter Sederhana (Underline) */}
              <div className="mt-6 flex flex-wrap gap-5 border-b border-neutral-200">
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
                      className={`pb-2.5 text-body-2 font-semibold -mb-px border-b-2 transition cursor-pointer ${
                        isActive
                          ? 'text-primary-400 border-primary-400'
                          : 'text-neutral-300 border-transparent hover:text-neutral-500'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kolom Kanan: Daftar Pertanyaan */}
            <div className="lg:col-span-8 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {filteredFaqs.map((item, index) => {
                const isOpen = openIndex === index;
                return (
                  <div key={`${item.category}-${item.question}`}>
                    <button
                      type="button"
                      onClick={() => handleToggleFaq(index)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group"
                    >
                      <span className="text-body-1 font-bold text-neutral-500 group-hover:text-primary-400 transition">
                        {item.question}
                      </span>

                      <span className="shrink-0 text-neutral-400 group-hover:text-primary-400 transition">
                        {isOpen ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
                          </svg>
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="pb-5 pr-8 text-body-2 text-neutral-400 leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
