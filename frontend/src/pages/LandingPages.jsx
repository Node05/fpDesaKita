import Navbar from '../components/layout/Navbar';
import Hero from '../components/Hero';
import KategoriUnggulan from '../components/KategoriUnggulan';
import TokoUnggulan from '../components/TokoUnggulan';
import KomitmenPelayanan from '../components/KomitmenPelayanan';
import Footer from '../components/layout/Footer';

export default function LandingPages() {
  return (
    <div className="min-h-screen bg-primary-100">
      <Navbar />
      <main>
        <Hero />
        <KategoriUnggulan />
        <TokoUnggulan />
        <KomitmenPelayanan />
      </main>
      <Footer />
    </div>
  );
}