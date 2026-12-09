import React from 'react';
import { Link } from 'react-router-dom';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';
import authBg from '../../assets/auth-bg.jpg';

export default function AuthLayout({
  title = 'Selamat Datang di DesaKita',
  subtitle = 'Belanja hasil panen, kuliner, dan produk UMKM langsung dari warga desa.',
  children,
}) {
  return (
    <div
      className="min-h-screen w-full bg-neutral-100 flex items-center justify-center p-4 sm:p-6 md:p-8 font-primary"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(0, 36, 93, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 36, 93, 0.045) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
      }}
    >
      <div className="w-full max-w-4xl min-h-[560px] bg-white border border-neutral-200 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-[0_12px_36px_rgba(0,36,93,0.08)]">
        {/* Panel Kiri: Foto + Logo + Teks Singkat */}
        <div
          className="relative w-full md:w-[45%] shrink-0 bg-cover bg-center flex flex-col justify-between p-7 sm:p-9 min-h-[220px] md:min-h-full"
          style={{ backgroundImage: `url(${authBg})` }}
        >
          {/* Gradient navy halus supaya foto tetap tajam dan teks terbaca jelas */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-500/90 via-primary-500/45 to-primary-500/20 pointer-events-none" />

          {/* Logo di Kiri Atas (bisa diklik kembali ke Landing Page) */}
          <div className="relative z-10">
            <Link
              to="/"
              className="inline-flex items-center bg-white/95 backdrop-blur-xs px-3.5 py-2 rounded-xl shadow-xs hover:bg-white transition"
            >
              <img
                src={logoDesaKita}
                alt="Logo DesaKita"
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Teks di Kiri Bawah */}
          <div className="relative z-10 mt-8 md:mt-0 text-white">
            <h1 className="font-primary text-2xl sm:text-[28px] font-bold leading-snug tracking-tight">
              {title}
            </h1>
            <p className="mt-2 text-body-2 text-white/85 leading-relaxed">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Panel Kanan: Area Form */}
        <div className="w-full md:w-[55%] flex-1 p-7 sm:p-10 md:p-11 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
