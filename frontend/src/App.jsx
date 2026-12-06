import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPages from './pages/LandingPages';
import TentangDesaKita from './pages/TentangDesaKita';
import Register from './pages/pages_user/Register';
import Login from './pages/pages_user/Login';
import Beranda from './pages/pages_user/Beranda';
import DetailProduk from './pages/pages_user/DetailProduk';
import Toko from './pages/pages_user/Toko';
import DetailToko from './pages/pages_user/DetailToko';
import Keranjang from './pages/pages_user/Keranjang';
import Pembayaran from './pages/pages_user/Pembayaran';
import Pesanan from './pages/pages_user/Pesanan';
import Profil from './pages/pages_user/Profil';
import Pengaturan from './pages/pages_user/Pengaturan';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPages />} />
        <Route path="/tentang" element={<TentangDesaKita />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/beranda" element={<Beranda />} />
        <Route path="/produk/:slug" element={<DetailProduk />} />
        <Route path="/toko" element={<Toko />} />
        <Route path="/toko/:slug" element={<DetailToko />} />
        <Route path="/keranjang" element={<Keranjang />} />
        <Route path="/pembayaran" element={<Pembayaran />} />
        <Route path="/pesanan" element={<Pesanan />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
      </Routes>
    </BrowserRouter>
  );
}