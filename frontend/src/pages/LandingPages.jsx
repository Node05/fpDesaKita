import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Hero from '../components/Hero';
import KategoriUnggulan from '../components/KategoriUnggulan';
import TokoUnggulan from '../components/TokoUnggulan';
import KomitmenPelayanan from '../components/KomitmenPelayanan';
import Footer from '../components/layout/Footer';
import { getAuthToken } from '../services/api';

export default function LandingPages() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = Boolean(getAuthToken());

  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return;
    const timer = setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
    return () => clearTimeout(timer);
  }, [location.state]);

  const handleSearch = (query) => {
    const q = query.trim();
    if (!q) return;
    if (isLoggedIn) {
      navigate('/beranda');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-primary flex flex-col">
      <Navbar
        isLoggedIn={isLoggedIn}
        showLandingEnter={isLoggedIn}
        onSearch={handleSearch}
      />
      <main className="flex-1 pb-12 md:pb-16">
        <Hero isLoggedIn={isLoggedIn} />
        <KategoriUnggulan />
        <TokoUnggulan />
        <KomitmenPelayanan />
      </main>
      <Footer />
    </div>
  );
}