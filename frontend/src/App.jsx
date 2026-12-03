import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPages from './pages/LandingPages';
import Register from './pages/pages_user/Register';
import DetailKeranjang from './pages/pages_user/DetailKeranjang';

export default function App() {
  return (
    /*<BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPages />} />
        <Route path="/register" element={<Register />} />
<<<<<<< HEAD
        <Route path="/login" element={<Login />} />
        <Route path="/beranda" element={<Beranda />} />
=======
>>>>>>> bae80c86cc8d2a0ff6085eb5e5f60102055d9c91
      </Routes>
    </BrowserRouter>*/
    <DetailKeranjang></DetailKeranjang>
  );
}