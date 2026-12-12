import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/auth/ProtectedRoute';
import LandingPages from './pages/LandingPages';
import TentangDesaKita from './pages/TentangDesaKita';
import SyaratKetentuan from './pages/SyaratKetentuan';
import CaraBelanja from './pages/CaraBelanja';
import TransaksiEscrow from './pages/TransaksiEscrow';
import JaminanPengembalian from './pages/JaminanPengembalian';
import KebijakanPrivasi from './pages/KebijakanPrivasi';
import Register from './pages/pages_user/Register';
import Login from './pages/pages_user/Login';
import Beranda from './pages/pages_user/Beranda';
import DetailProduk from './pages/pages_user/DetailProduk';
import Toko from './pages/pages_user/Toko';
import DetailToko from './pages/pages_user/DetailToko';
import Keranjang from './pages/pages_user/Keranjang';
import Pembayaran from './pages/pages_user/Pembayaran';
import CheckoutQris from './pages/pages_user/CheckoutQris';
import Pesanan from './pages/pages_user/Pesanan';
import Chat from './pages/pages_user/Chat';
import Profil from './pages/pages_user/Profil';
import PengaturanUmum from './pages/pages_user/PengaturanUmum';
import DashboardUmkmPage from './pages/pages_umkm/Dashboard_umkm';
import KelolaToko from './pages/pages_umkm/KelolaToko';
import KelolaProdukUmkm from './pages/pages_umkm/KelolaProduk';
import PengaturanToko from './pages/pages_umkm/PengaturanToko';
import DashboardAdmin from './pages/pages_superadmin/Dashboard_admin';
import AdminLogin from './pages/pages_superadmin/AdminLogin';
import FloatingChatButton from './components/chat/FloatingChatButton';
import NotFound from './pages/NotFound';
import BukaToko from './pages/pages_umkm/DaftarToko';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rute Publik */}
        <Route path="/" element={<LandingPages />} />
        <Route path="/tentang" element={<TentangDesaKita />} />
        <Route path="/syarat-ketentuan" element={<SyaratKetentuan />} />
        <Route path="/cara-belanja" element={<CaraBelanja />} />
        <Route path="/transaksi-escrow" element={<TransaksiEscrow />} />
        <Route path="/jaminan-pengembalian" element={<JaminanPengembalian />} />
        <Route path="/kebijakan-privasi" element={<KebijakanPrivasi />} />

        {/* Rute Khusus Belum Login */}
        <Route element={<GuestRoute />}>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Rute Wajib Login (JWT + RBAC: pembeli, penjual, admin) */}
        <Route element={<ProtectedRoute allowedRoles={['pembeli', 'penjual', 'admin']} />}>
          <Route path="/beranda" element={<Beranda />} />
          <Route path="/produk/:slug" element={<DetailProduk />} />
          <Route path="/toko" element={<Toko />} />
          <Route path="/toko/:slug" element={<DetailToko />} />
          <Route path="/keranjang" element={<Keranjang />} />
          <Route path="/pembayaran" element={<Pembayaran />} />
          <Route path="/bayar/:orderCode" element={<CheckoutQris />} />
          <Route path="/pesanan" element={<Pesanan />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:conversationId" element={<Chat />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/pengaturan" element={<PengaturanUmum />} />
          <Route path="/pengaturanumum" element={<PengaturanUmum />} />
          <Route path="/dashboard_umkm" element={<DashboardUmkmPage />} />
          <Route path="/kelolatoko" element={<KelolaToko />} />
          <Route path="/kelolaproduk" element={<KelolaProdukUmkm />} />
          <Route path="/pengaturan-toko" element={<PengaturanToko />} />
          <Route path="/buka-toko" element={<BukaToko />} />
        </Route>

        {/* Portal Login Khusus Admin (Terpisah + 2FA + Anti-Brute-Force) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Rute Khusus Super Admin (RBAC: admin) */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/dashboard_admin" element={<DashboardAdmin />} />
        </Route>

        {/* Halaman 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <FloatingChatButton />
    </BrowserRouter>
  );
}