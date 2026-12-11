import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logoDesaKitaCareDark from '../../assets/desakita-care-f.png';
import escrowAccountIcon from '../../assets/icons/escrow-account.png';
import { getAuthToken } from '../../services/api';

const CARE_TOPICS = [
  { label: 'Cara Belanja', path: '/cara-belanja' },
  { label: 'Transaksi Escrow', path: '/transaksi-escrow' },
  { label: 'Jaminan Pengembalian', path: '/jaminan-pengembalian' },
  { label: 'Syarat & Ketentuan', path: '/syarat-ketentuan' },
  { label: 'Kebijakan Privasi', path: '/kebijakan-privasi' },
  { label: 'Tentang DesaKita', path: '/tentang' },
];

function TopicIllustration({ path }) {
  switch (path) {
    case '/cara-belanja':
      return (
        <svg className="h-12 w-12 shrink-0" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" fill="#E0F2FE" />
          <rect x="13" y="17" width="22" height="19" rx="4" fill="#2563EB" />
          <path d="M18 17v-2a6 6 0 0 1 12 0v2" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="33" cy="32" r="7" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M30.5 32l1.6 1.6 3.4-3.4" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '/transaksi-escrow':
      return (
        <img
          src={escrowAccountIcon}
          alt="Transaksi Escrow"
          className="h-12 w-12 shrink-0 object-contain"
        />
      );
    case '/jaminan-pengembalian':
      return (
        <svg className="h-12 w-12 shrink-0" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" fill="#FEF3C7" />
          <rect x="12" y="16" width="22" height="18" rx="3.5" fill="#F59E0B" />
          <path d="M12 22h22" stroke="#FEF3C7" strokeWidth="2" />
          <circle cx="33" cy="32" r="7.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M30 32.2l2 2 4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '/syarat-ketentuan':
      return (
        <svg className="h-12 w-12 shrink-0" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" fill="#EDE9FE" />
          <rect x="14" y="11" width="19" height="25" rx="3" fill="#7C3AED" />
          <path d="M18 18h11M18 23h11M18 28h7" stroke="#EDE9FE" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="33" cy="32" r="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M33 29v3.5M33 35h.01" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case '/kebijakan-privasi':
      return (
        <svg className="h-12 w-12 shrink-0" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" fill="#FFE4E6" />
          <rect x="14" y="21" width="18" height="15" rx="3.5" fill="#E11D48" />
          <path d="M18 21v-3a5 5 0 0 1 10 0v3" stroke="#9F1239" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="33" cy="32" r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="33" cy="31" r="1.8" fill="#FFFFFF" />
          <path d="M33 32.8v2.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg className="h-12 w-12 shrink-0" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" fill="#CFFAFE" />
          <path d="M13 21l11-8 11 8v14a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V21z" fill="#0891B2" />
          <rect x="20" y="26" width="8" height="11" rx="1.5" fill="#FEF08A" />
          <circle cx="34" cy="17" r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
  }
}

export default function CareLayout({
  title,
  subtitle,
  searchQuery = '',
  onSearchChange,
  children,
}) {
  const { pathname } = useLocation();
  const isLoggedIn = Boolean(getAuthToken());
  const homePath = isLoggedIn ? '/beranda' : '/';

  return (
    <div className="min-h-screen bg-white font-primary text-slate-700 flex flex-col">
      {/* Top Navbar — Clean Putih Simetris ala Blibli Care */}
      <header className="w-full bg-white border-b border-slate-200/80 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4 md:gap-8">
          {/* Kolom Kiri (sejajar sidebar): Logo DesaKita Care */}
          <div className="md:w-52 shrink-0">
            <Link to={homePath} className="inline-flex items-center">
              <img
                src={logoDesaKitaCareDark}
                alt="DesaKita Care"
                className="h-8 md:h-9 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Kolom Kanan (sejajar konten): Search Bar */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Ada yang bisa kami bantu?"
              className="w-full h-10 pl-4 pr-10 rounded-md bg-[#F3F4F6] border border-transparent text-body-2 text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-blue-400 focus:outline-none transition"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            ) : (
              <svg
                className="w-4.5 h-4.5 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
        </div>
      </header>

      {/* Main Centered Container */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 pb-16">
        {/* Link Kembali (sejajar logo) */}
        <div className="mb-6">
          <Link
            to={homePath}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0095DA] hover:underline"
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
            <span>Kembali</span>
          </Link>
        </div>

        {/* 2 Kolom Simetris ala Blibli Care */}
        <div className="flex flex-col md:flex-row items-start">
          {/* Sidebar Kiri Polos */}
          <aside className="w-full md:w-52 shrink-0 md:pr-6 pb-5 md:pb-0 md:sticky md:top-24">
            <nav aria-label="Menu DesaKita Care">
              <ul className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible border-b md:border-b-0 border-slate-200 pb-2.5 md:pb-0">
                {CARE_TOPICS.map((item) => (
                  <li key={item.path} className="shrink-0">
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `block px-2.5 md:px-0 py-2 text-[13.5px] transition whitespace-nowrap ${
                          isActive
                            ? 'font-bold text-slate-900'
                            : 'font-normal text-slate-400 hover:text-slate-700'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Konten Kanan dengan Garis Pembatas Tipis */}
          <main className="flex-1 min-w-0 w-full md:border-l md:border-slate-200/80 md:pl-10">
            {/* Header Topik + Ikon Ilustrasi Playful */}
            {title && (
              <div className="flex items-center gap-4 pb-5 border-b border-slate-200/80">
                <TopicIllustration path={pathname} />
                <div>
                  <h1 className="text-[18px] sm:text-[20px] font-bold text-slate-800 tracking-tight">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-0.5 text-[13px] text-slate-400 leading-relaxed">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="pt-6">{children}</div>
          </main>
        </div>
      </div>

      {/* Footer Tipis & Bersih */}
      <footer className="w-full bg-[#FAFAFA] border-t border-slate-200/80 text-slate-400">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} DesaKita Care</span>
            <a href="mailto:halo@desakita.id" className="hover:text-[#0095DA] transition">
              halo@desakita.id
            </a>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0095DA] transition"
            >
              +62 812-3456-7890
            </a>
          </div>

          <div className="flex items-center gap-5">
            <Link to="/syarat-ketentuan" className="hover:text-[#0095DA] transition">
              Syarat &amp; Ketentuan
            </Link>
            <Link to="/kebijakan-privasi" className="hover:text-[#0095DA] transition">
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
