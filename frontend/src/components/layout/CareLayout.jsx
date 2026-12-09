import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import logoDesaKitaCareDark from '../../assets/desakita-care-f.png';
import { getAuthToken } from '../../services/api';

const CARE_TOPICS = [
  { label: 'Cara Belanja', path: '/cara-belanja' },
  { label: 'Transaksi Escrow', path: '/transaksi-escrow' },
  { label: 'Jaminan Pengembalian', path: '/jaminan-pengembalian' },
  { label: 'Syarat & Ketentuan', path: '/syarat-ketentuan' },
  { label: 'Kebijakan Privasi', path: '/kebijakan-privasi' },
  { label: 'Tentang DesaKita', path: '/tentang' },
];

export default function CareLayout({
  title,
  subtitle,
  searchQuery = '',
  onSearchChange,
  children,
}) {
  const isLoggedIn = Boolean(getAuthToken());
  const homePath = isLoggedIn ? '/beranda' : '/';

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500 flex flex-col">
      {/* Top Navbar DesaKita Care — konsisten dengan seluruh aplikasi */}
      <header className="w-full bg-neutral-100 border-b border-neutral-300 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 md:gap-10">
          <Link to={homePath} className="inline-flex items-center shrink-0">
            <img
              src={logoDesaKitaCareDark}
              alt="DesaKita Care"
              className="h-9 md:h-10 w-auto object-contain"
            />
          </Link>

          {/* Kolom Pencarian Bantuan */}
          <div className="relative flex-1 max-w-lg">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Cari panduan, QRIS, chat penjual, atau kebijakan..."
              className="w-full h-10 pl-3.5 pr-10 rounded-md bg-white border border-neutral-300 text-body-2 text-neutral-500 placeholder:text-neutral-400 focus:outline-none focus:border-primary-400 transition"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-neutral-500"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            ) : (
              <svg
                className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
                />
              </svg>
            )}
          </div>

          <Link
            to={homePath}
            className="hidden sm:inline-flex items-center gap-1.5 text-body-3 font-semibold text-primary-500 hover:text-primary-400 transition shrink-0"
          >
            <span>Kembali ke DesaKita</span>
          </Link>
        </div>
      </header>

      {/* Konten Utama */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {/* Link Kembali Mobile */}
        <div className="mb-4 sm:hidden">
          <Link
            to={homePath}
            className="inline-flex items-center gap-1.5 text-body-3 font-semibold text-primary-400 hover:underline"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
            <span>Kembali ke DesaKita</span>
          </Link>
        </div>

        {/* Layout 2 Kolom Editorial: Sidebar Polos + Area Baca */}
        <div className="flex flex-col md:flex-row items-start">
          {/* Sidebar Kiri Flat */}
          <aside className="w-full md:w-56 shrink-0 md:pr-8 pb-6 md:pb-0 md:sticky md:top-24">
            <nav aria-label="Menu DesaKita Care">
              <p className="hidden md:block pb-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-400">
                Topik Bantuan
              </p>
              <ul className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible border-b md:border-b-0 border-neutral-200 pb-2 md:pb-0">
                {CARE_TOPICS.map((item) => (
                  <li key={item.path} className="shrink-0">
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `block px-2.5 md:px-0 py-2 text-body-2 transition whitespace-nowrap ${
                          isActive
                            ? 'font-bold text-primary-500 border-b-2 md:border-b-0 md:border-l-2 border-primary-500 md:pl-3'
                            : 'font-normal text-neutral-400 hover:text-primary-500 md:pl-3 md:border-l-2 md:border-transparent'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Kontak Cepat (Desktop) */}
            <div className="hidden md:block mt-8 pt-6 border-t border-neutral-200">
              <p className="text-[12px] font-bold text-primary-500">
                Butuh bantuan langsung?
              </p>
              <p className="mt-1 text-[12px] text-neutral-400 leading-relaxed">
                Senin – Sabtu, 08.00 – 17.00 WIB
              </p>
              <div className="mt-3 space-y-1.5 text-[12px]">
                <a
                  href="mailto:halo@desakita.id"
                  className="block font-medium text-primary-400 hover:underline"
                >
                  halo@desakita.id
                </a>
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noreferrer"
                  className="block font-medium text-primary-400 hover:underline"
                >
                  +62 812-3456-7890
                </a>
              </div>
            </div>
          </aside>

          {/* Area Konten Kanan Flat & Terukur */}
          <main className="flex-1 min-w-0 w-full md:border-l md:border-neutral-200 md:pl-10 lg:pl-12">
            <div className="max-w-[740px]">
              {title && (
                <div className="pb-5 border-b border-neutral-200">
                  <h1 className="text-2xl sm:text-[28px] font-bold text-primary-500 tracking-[-0.02em] leading-tight">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-2 text-[14px] text-neutral-400 leading-relaxed">
                      {subtitle}
                    </p>
                  )}
                </div>
              )}

              <div className="pt-6">{children}</div>
            </div>
          </main>
        </div>
      </div>

      {/* Footer DesaKita Care */}
      <footer className="w-full bg-white border-t border-neutral-200 text-neutral-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <img
                src={logoDesaKitaCareDark}
                alt="DesaKita Care"
                className="h-7 w-auto object-contain"
              />
              <p className="mt-2 text-body-3 text-neutral-400">
                Pusat bantuan resmi untuk pembeli dan mitra UMKM DesaKita.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body-3 text-neutral-400">
              <a
                href="mailto:halo@desakita.id"
                className="hover:text-primary-400 transition"
              >
                halo@desakita.id
              </a>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary-400 transition"
              >
                +62 812-3456-7890
              </a>
              <span>Senin – Sabtu, 08.00 – 17.00 WIB</span>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-body-3 text-neutral-400">
            <p>© {new Date().getFullYear()} DesaKita Care. Seluruh hak cipta dilindungi.</p>
            <div className="flex items-center gap-5">
              <Link to={homePath} className="hover:text-primary-400 transition">
                Kembali ke DesaKita
              </Link>
              <Link to="/syarat-ketentuan" className="hover:text-primary-400 transition">
                Syarat &amp; Ketentuan
              </Link>
              <Link to="/kebijakan-privasi" className="hover:text-primary-400 transition">
                Kebijakan Privasi
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
