import React, { useState } from 'react';
import logoDesaKita from '../assets/desakitalogo.png';

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    console.log('Mencari:', searchQuery);
  };

  return (
    <nav className="w-full bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 py-3">

          {/* Logo DesaKita */}
          <a href="/" className="flex items-center shrink-0">
            <img
              src={logoDesaKita}
              alt="DesaKita"
              className="h-20 md:h-24 -my-4 w-auto object-contain"
            />
          </a>

          {/* Kolom Pencarian */}
          <form
            onSubmit={handleSearch}
            className="order-3 md:order-2 w-full md:flex-1 md:max-w-2xl"
          >
            <div className="relative flex items-center">
              <svg
                className="w-5 h-5 text-slate-600 absolute left-4 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari beras organik, jagung pipil, bibit kacang..."
                className="w-full pl-11 pr-4 py-2 text-sm text-slate-800 placeholder-slate-500 bg-[#DCE3F0] border border-slate-400 rounded-full focus:outline-none focus:ring-2 focus:ring-[#13469E] focus:bg-white transition"
              />
            </div>
          </form>

          {/* Tombol Masuk & Daftar */}
          <div className="order-2 md:order-3 flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              className="px-4 sm:px-6 py-2 text-sm font-semibold text-[#13469E] border border-[#13469E] bg-white hover:bg-blue-50 rounded-xl transition cursor-pointer"
            >
              Masuk
            </button>
            <button
              type="button"
              className="px-4 sm:px-6 py-2 text-sm font-semibold text-white bg-[#13469E] hover:bg-[#0F3880] rounded-xl transition cursor-pointer"
            >
              Daftar
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}