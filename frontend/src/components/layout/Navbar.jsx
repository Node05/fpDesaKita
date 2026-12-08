import React, { useState } from 'react';
import Button from '../ui/Button';
import SearchBar from '../ui/SearchBar';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';
import { Link } from 'react-router-dom';

export default function Navbar({
  isLoggedIn = false,
  showLandingEnter = false,
  searchPlaceholder = 'Cari beras organik, jagung pipil, bibit kacang...',
  onSearch,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    } else {
      console.log('Mencari:', searchQuery);
    }
  };

  return (
    <nav className="w-full bg-neutral-100 border-b border-neutral-300 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex flex-wrap items-center gap-4 py-3 ${
            isLoggedIn && !showLandingEnter
              ? 'justify-start md:gap-12'
              : 'justify-between'
          }`}
        >
          {/* Logo DesaKita */}
          <Link
            to={isLoggedIn ? '/beranda' : '/'}
            className="flex items-center shrink-0"
          >
            <img
              src={logoDesaKita}
              alt="DesaKita"
              className="h-9 md:h-11 w-auto object-contain"
            />
          </Link>

          {/* Kolom Pencarian */}
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onSubmit={handleSearch}
            placeholder={searchPlaceholder}
            className="order-3 md:order-2 md:flex-1 md:max-w-2xl"
          />

          {/* Tombol Masuk & Daftar (Atau hanya Masuk ke Beranda jika sudah login di Landing Page) */}
          {showLandingEnter ? (
            <div className="order-2 md:order-3 flex items-center shrink-0">
              <Link to="/beranda">
                <Button variant="primary">Masuk</Button>
              </Link>
            </div>
          ) : !isLoggedIn ? (
            <div className="order-2 md:order-3 flex items-center gap-5 shrink-0">
              <Link to="/login">
                <Button variant="outline">Masuk</Button>
              </Link>

              <Link to="/register">
                <Button variant="primary">Daftar</Button>
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </nav>
  );
}