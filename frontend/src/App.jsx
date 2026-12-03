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
      </Routes>
    </BrowserRouter>*/
    <DetailKeranjang></DetailKeranjang>
  );
}