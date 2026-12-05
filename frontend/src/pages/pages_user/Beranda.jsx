import React, { useEffect, useState } from 'react';
import UserLayout from '../../components/layout/UserLayout';
import ProductCard from '../../components/ui/ProductCard';
import hero1 from '../../assets/hero1.jpg';
import { getProducts } from '../../services/api';
import { addToCart } from '../../services/cart';

const defaultProductImage =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80';

export default function Beranda() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError('');
        const data = await getProducts();
        if (isMounted) {
          const normalized = (Array.isArray(data) ? data : []).map((item) => ({
            ...item,
            price: Number(item.price || 0),
            unit: item.unit || 'pcs',
            image: item.image || defaultProductImage,
          }));
          setProducts(normalized);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Gagal memuat daftar produk.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter produk berdasarkan pencarian dari Navbar
  const filteredProducts = products.filter((item) =>
    item.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const handleAddToCart = (product, quantity) => {
    addToCart(product, quantity);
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

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3.5 animate-pulse"
              >
                <div className="w-full aspect-square rounded-xl bg-slate-200" />
                <div className="mt-3 h-4 bg-slate-200 rounded w-3/4" />
                <div className="mt-3 h-5 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-body-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        ) : filteredProducts.length > 0 ? (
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
            {searchKeyword
              ? `Produk "${searchKeyword}" tidak ditemukan.`
              : 'Belum ada produk yang tersedia.'}
          </p>
        )}
      </section>
    </UserLayout>
  );
}
