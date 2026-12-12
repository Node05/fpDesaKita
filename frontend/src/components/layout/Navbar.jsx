import React, { useState } from 'react';
import Button from '../ui/Button';
import SearchBar from '../ui/SearchBar';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';
import logoDesaKitaSeller from '../../assets/desakita-seller.png';
import supportIcon from '../../assets/support.png';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAuthToken } from '../../services/api';

const SELLER_ROUTES = ['/dashboard_umkm', '/kelolatoko', '/kelolaproduk', '/pengaturan-toko', '/buka-toko'];

export default function Navbar({
  isLoggedIn,
  showLandingEnter = false,
  searchPlaceholder = 'Cari beras organik, jagung pipil, bibit kacang...',
  onSearch,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isSellerPage = SELLER_ROUTES.some((prefix) => pathname.startsWith(prefix));
  const effectiveLoggedIn = isLoggedIn ?? (isSellerPage || Boolean(getAuthToken()));

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (onSearch) {
      onSearch(trimmed);
    } else if (trimmed) {
      navigate(`/beranda?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/beranda');
    }
  };

  return (
    <nav className="w-full bg-neutral-100 border-b border-neutral-300 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 py-3">
          {/* Logo DesaKita / DesaKita Seller */}
          <Link
            to={isSellerPage ? '/dashboard_umkm' : effectiveLoggedIn ? '/beranda' : '/'}
            className="flex items-center shrink-0"
          >
            <img
              src={isSellerPage ? logoDesaKitaSeller : logoDesaKita}
              alt={isSellerPage ? 'DesaKita Seller' : 'DesaKita'}
              className="h-9 md:h-10 w-auto object-contain"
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

          {/* Tombol Kanan: Landing Enter / Masuk & Daftar / Support Icon */}
          {showLandingEnter ? (
            <div className="order-2 md:order-3 flex items-center shrink-0">
              <Link to="/beranda">
                <Button variant="primary">Masuk</Button>
              </Link>
            </div>
          ) : !effectiveLoggedIn ? (
            <div className="order-2 md:order-3 flex items-center gap-5 shrink-0">
              <Link to="/login">
                <Button variant="outline">Masuk</Button>
              </Link>

              <Link to="/register">
                <Button variant="primary">Daftar</Button>
              </Link>
            </div>
          ) : (
            <div className="order-2 md:order-3 flex items-center shrink-0">
              <Link
                to="/cara-belanja"
                title="Pusat Bantuan DesaKita Care"
                aria-label="Pusat Bantuan DesaKita Care"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 transition-colors hover:border-primary-300 hover:bg-primary-100/20"
              >
                <img
                  src={supportIcon}
                  alt="DesaKita Care"
                  className="h-4 w-4 object-contain"
                />
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}