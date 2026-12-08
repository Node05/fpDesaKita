import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import logoDesaKita from '../assets/icons/desakita-logo.svg';
import terlalujauhImg from '../assets/terlalujauh.png';
import { getAuthToken } from '../services/api';

export default function NotFound() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = Boolean(getAuthToken());
  const homePath = isLoggedIn ? '/beranda' : '/';

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-primary text-neutral-500 flex flex-col">
      {/* Header Ringkas */}
      <header className="w-full bg-neutral-100 border-b border-neutral-300 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <Link to={homePath} className="inline-flex items-center">
            <img
              src={logoDesaKita}
              alt="DesaKita"
              className="h-9 md:h-10 w-auto object-contain"
            />
          </Link>
        </div>
      </header>

      {/* Konten 404 */}
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg text-center">
              <img
                src={terlalujauhImg}
                alt="Sepertinya kamu berjalan terlalu jauh"
                className="mx-auto w-56 sm:w-64 h-auto object-contain mix-blend-multiply select-none"
              />

          <p className="mt-2 text-[11px] font-bold tracking-widest text-neutral-400">
            ERROR 404
          </p>

          <h1 className="mt-1.5 text-xl sm:text-2xl font-bold text-primary-500">
            Sepertinya kamu berjalan terlalu jauh.
          </h1>

          <p className="mt-2 text-body-2 text-neutral-400">
            Halaman <span className="font-semibold text-neutral-500">{location.pathname}</span> tidak ditemukan atau sudah dipindahkan.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to={homePath}>
              <Button variant="primary" className="text-body-2!">
                {isLoggedIn ? 'Kembali ke Beranda' : 'Kembali ke Halaman Utama'}
              </Button>
            </Link>

            <Button
              type="button"
              variant="outline"
              className="text-body-2!"
              onClick={() => navigate(-1)}
            >
              Halaman Sebelumnya
            </Button>
          </div>

          <p className="mt-6 text-xs text-neutral-400">
            Butuh bantuan? Kunjungi{' '}
            <Link
              to="/cara-belanja"
              className="font-semibold text-primary-400 hover:text-primary-500 hover:underline"
            >
              DesaKita Care
            </Link>
            .
          </p>
              </div>
            </main>
          </div>
          );
}
