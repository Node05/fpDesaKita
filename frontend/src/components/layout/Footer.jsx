import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAuthToken } from '../../services/api';

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = Boolean(getAuthToken());

  const handleKategoriClick = (e) => {
    e.preventDefault();
    if (isLoggedIn) {
      navigate('/beranda');
      return;
    }
    if (location.pathname === '/') {
      document
        .getElementById('kategori-unggulan')
        ?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/', { state: { scrollTo: 'kategori-unggulan' } });
  };

  return (
    <footer className="w-full bg-[#003D99] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        
        {/* Grid 4 Kolom */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Kolom 1: Brand & Deskripsi */}
          <div className="lg:col-span-4">
            <h3 className="text-lg font-bold tracking-tight">
              DesaKita – Marketplace Digital Desa
            </h3>
            <p className="mt-4 text-sm text-blue-100/90 leading-relaxed text-justify">
              DesaKita adalah marketplace digital yang memberdayakan para UMKM,
              petani, nelayan, dan pengrajin lokal untuk memasarkan produk mereka
              ke jangkauan yang lebih luas. Dengan DesaKita, Anda bisa menemukan
              berbagai produk unggulan dan komoditas lokal langsung dari tangan pertama.
            </p>
          </div>

          {/* Kolom 2: Jelajahi */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Jelajahi
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-blue-100/85">
              <li>
                <Link
                  to={isLoggedIn ? '/beranda' : '/register'}
                  className="hover:text-white transition"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <a
                  href="/#kategori-unggulan"
                  onClick={handleKategoriClick}
                  className="hover:text-white transition"
                >
                  Kategori Unggulan
                </a>
              </li>
              <li>
                <Link to="/toko" className="hover:text-white transition">
                  Toko Lokal
                </Link>
              </li>
              <li>
                <Link to="/tentang" className="hover:text-white transition">
                  Tentang DesaKita
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Mitra & Layanan */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Mitra & Layanan
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-blue-100/85">
              <li>
                <Link
                  to={isLoggedIn ? '/profil' : '/register'}
                  className="hover:text-white transition"
                >
                  Daftar Jadi Mitra UMKM
                </Link>
              </li>
              <li>
                <Link to="/cara-belanja" className="hover:text-white transition">
                  Cara Belanja
                </Link>
              </li>
              <li>
                <Link to="/transaksi-escrow" className="hover:text-white transition">
                  Transaksi ESCROW
                </Link>
              </li>
              <li>
                <Link to="/jaminan-pengembalian" className="hover:text-white transition">
                  Jaminan Pengembalian
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Hubungi Kami */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Hubungi Kami
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-blue-100/85">
              <li>
                <a
                  href="mailto:halo@desakita.id"
                  className="hover:text-white transition"
                >
                  halo@desakita.id
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition"
                >
                  +62 812-3456-7890
                </a>
              </li>
              <li>Senin – Sabtu, 08.00 – 17.00 WIB</li>
            </ul>
          </div>

        </div>

        {/* Garis Pemisah & Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-100/80">
          <p>
            © {new Date().getFullYear()} DesaKita. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/syarat-ketentuan" className="hover:text-white transition">
              Syarat & Ketentuan
            </Link>
            <Link to="/kebijakan-privasi" className="hover:text-white transition">
              Kebijakan Privasi
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}