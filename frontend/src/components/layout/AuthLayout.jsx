import React from 'react';
import logoDesaKita from '../../assets/desakitalogo.png';
import authBg from '../../assets/auth-bg.jpg';

export default function AuthLayout({
  title = 'Selamat Datang!',
  children,
}) {
  return (
    <div className="min-h-screen w-full bg-neutral-100 flex items-center justify-center p-4 font-primary">
      {/* Kartu Utama (Tempat Login) */}
      <div className="w-full max-w-166 min-h-134.5 bg-white border-[3px] border-black/15 rounded-[25px] overflow-hidden flex flex-col md:flex-row shadow-sm">
        
        {/* Bagian Kiri (Gambar Latar + Logo + Judul) */}
        <div
          className="relative w-full md:w-75.25 shrink-0 bg-cover bg-center flex flex-col justify-start px-6 pt-12 pb-10 md:pt-25"
          style={{ backgroundImage: `url(${authBg})` }}
        >
          {/* Overlay putih transparan tipis agar teks tetap kontras seperti di Figma */}
          <div className="absolute inset-0 bg-white/55 pointer-events-none" />

          <div className="relative z-10 flex flex-col items-start gap-4">
            <img
              src={logoDesaKita}
              alt="Logo DesaKita"
              className="w-[240px] md:w-[270px] h-auto object-contain"
            />
            <h1 className="font-primary text-heading-3 md:text-heading-1 font-bold text-primary-500 tracking-tight">
              {title}
            </h1>
          </div>
        </div>

        {/* Bagian Kanan (Area Form) */}
        <div className="w-full md:w-[363px] flex-1 px-6 md:px-[19px] py-[30px] flex flex-col justify-between">
          {children}
        </div>

      </div>
    </div>
  );
}