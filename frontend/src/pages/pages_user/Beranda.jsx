import React, { useState } from 'react';
import UserLayout from '../../components/layout/UserLayout';
import ProductCard from '../../components/ui/ProductCard';
import hero1 from '../../assets/hero1.jpg';

const dummyProducts = [
  {
    id: 1,
    name: 'Nasi Gurih Dua Putra',
    price: 12500,
    unit: 'porsi',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 2,
    name: 'Keripik Singkong Bu Tia',
    price: 15000,
    unit: 'pcs',
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 3,
    name: 'Kuli Bangunan (Borongan)',
    price: 10000000,
    unit: 'minggu',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 4,
    name: 'Grooming Hewan',
    price: 50000,
    unit: 'ekor',
    image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 5,
    name: 'Kopi Robusta Pasir Wangi (250 gr)',
    price: 38000,
    unit: 'pack',
    image: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 6,
    name: 'Sayur Bit Merah Dataran Tinggi Pak Hatta (500 gr)',
    price: 12500,
    unit: 'porsi',
    image: 'https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?auto=format&fit=crop&w=500&q=80',
  },
];

export default function Beranda() {
  const [searchKeyword, setSearchKeyword] = useState('');

  // Filter produk berdasarkan pencarian dari Navbar
  const filteredProducts = dummyProducts.filter((item) =>
    item.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const handleAddToCart = (product, quantity) => {
    alert(`Berhasil menambahkan ${quantity}x ${product.name} ke keranjang!`);
  };

  // Hero Banner Katalog
  const catalogBanner = (
    <div className="relative w-full h-52 sm:h-64 md:h-72 rounded-[24px] overflow-hidden shadow-sm">
      <img
        src={hero1}
        alt="Banner Katalog DesaKita"
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Overlay biru gelap */}
      <div className="absolute inset-0 bg-[#08244B]/75" />

      <div className="relative z-10 h-full px-6 sm:px-10 md:px-12 flex flex-col justify-center">
        <p className="text-body-1 sm:text-lg font-primary font-medium text-sky-200">
          Selamat Datang di
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl md:text-heading-3 font-primary font-bold text-white leading-snug max-w-xl">
          Katalog Komoditas Panen dan Olahan UMKM Desa
        </h1>
      </div>
    </div>
  );

  return (
    <UserLayout banner={catalogBanner} onSearch={setSearchKeyword}>
      <section>
        <h2 className="text-lg sm:text-xl font-primary font-bold text-secondary-300 mb-4">
          Rekomendasi
        </h2>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        ) : (
          <p className="text-body-2 text-slate-500 py-8 text-center">
            Produk "{searchKeyword}" tidak ditemukan.
          </p>
        )}
      </section>
    </UserLayout>
  );
}