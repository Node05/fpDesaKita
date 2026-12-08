import React, { useState, useEffect } from 'react';
import hero1 from '../assets/hero1.jpg'; // sesuaikan dengan nama file gambarmu
import hero2 from '../assets/hero2.jpg';
import hero3 from '../assets/hero3.jpg'; // jika ada lebih dari 2 gambar, tambahkan di sini
import Button from './ui/Button';
import Reveal from './ui/Reveal';
import { Link } from 'react-router-dom';


const heroImages = [hero1, hero2, hero3];

export default function Hero({ isLoggedIn = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? heroImages.length - 1 : prev - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === heroImages.length - 1 ? 0 : prev + 1
    );
  };

  // Otomatis ganti gambar setiap 5 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) =>
        prev === heroImages.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const scrollToKategori = () => {
    const section = document.getElementById('kategori-unggulan');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full h-[540px] md:h-[680px] overflow-hidden">
      {/* Background Images dengan efek fade */}
      {heroImages.map((img, index) => (
        <img
          key={index}
          src={img}
          alt={`Slide ${index + 1}`}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Overlay gelap supaya teks tetap terbaca */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/40 to-transparent" />

      {/* Konten Hero */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
        <Reveal className="max-w-xl text-white">
          <h1 className="text-4xl sm:text-5xl md:text-display-3 font-primary font-bold leading-tight">
            Pemberdayaan UMKM Warga Desa Indonesia
          </h1>
          <p className="mt-4 text-body-1 font-primary text-white">
            Jelajahi beragam produk unggulan lokal langsung dari UMKM masyarakat desa.
          </p>

          {/* Tombol CTA */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            
            <Button variant="primary" onClick={scrollToKategori} className="rounded-full!">
              Jelajahi Kategori
            </Button>
            {isLoggedIn ? (
              <Link to="/beranda">
                <Button variant="outline" className="rounded-full!">
                  Masuk ke Beranda
                </Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button variant="outline" className="rounded-full!">
                  Daftar Jadi Mitra
                </Button>
              </Link>
            )}
          </div>

          {/* Tombol Panah Geser Kiri & Kanan */}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Gambar sebelumnya"
              className="w-9 h-9 rounded-full bg-white/50 hover:bg-white/80 text-slate-800 flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Gambar berikutnya"
              className="w-9 h-9 rounded-full bg-white/50 hover:bg-white/80 text-slate-800 flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}