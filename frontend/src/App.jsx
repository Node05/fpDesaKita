import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPages from './pages/LandingPages';
import Register from './pages/pages_user/Register';
import Login from './pages/pages_user/Login';
import Beranda from './pages/pages_user/Beranda';
import Toko from './pages/pages_user/Toko';
import Keranjang from './pages/pages_user/Keranjang';
import Profil from './pages/pages_user/Profil';
import Pengaturan from './pages/pages_user/Pengaturan';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPages />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/beranda" element={<Beranda />} />
        <Route path="/toko" element={<Toko />} />
        <Route path="/keranjang" element={<Keranjang />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
      </Routes>
    </BrowserRouter>
  );
}