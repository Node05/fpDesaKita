import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken, getCategories } from '../services/api';
import Reveal from './ui/Reveal';
import imageMakanan from '../assets/imagemakanan.png';
import imagePertanian from '../assets/imagepertanian.jpeg';

const categoryImageMap = {
  'makanan-berat': imageMakanan,
  'makanan-minuman': imageMakanan,
  'camilan-pedas': imageMakanan,
  pertanian: imagePertanian,
  peternakan:
    'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80',
  kerajinan:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=600&q=80',
  jasa: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
};

const defaultCategoryImage = imageMakanan;

export default function KategoriUnggulan({ onSelectCategory }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleCategoryClick = (item) => {
    if (!getAuthToken()) {
      navigate('/login', {
        state: {
          successMessage: 'Silakan masuk terlebih dahulu untuk melihat produk dalam kategori ini.',
        },
      });
      return;
    }

    if (onSelectCategory) {
      onSelectCategory(item);
    } else {
      navigate(`/beranda?category=${encodeURIComponent(item.slug)}`);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchCategories() {
      try {
        setLoading(true);
        setError('');
        const data = await getCategories();
        if (isMounted) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Gagal memuat kategori.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="kategori-unggulan"
      className="w-full bg-[#F8FAFC] py-12 md:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <Reveal>
          <p className="text-xs font-medium text-slate-600">
            Kategori Unggulan
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F9D8A] tracking-tight">
            Temukan Kategori Unggulan
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Pilih kategori untuk melihat produk yang sesuai dengan kebutuhan Anda.
          </p>
        </Reveal>

        {/* Status Loading / Error / Kosong / Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl overflow-hidden bg-white shadow-sm animate-pulse"
              >
                <div className="w-full aspect-square bg-slate-200" />
                <div className="h-11 bg-slate-300" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mt-8 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        ) : categories.length === 0 ? (
          <p className="mt-8 text-sm text-slate-500">
            Belum ada kategori tersedia.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {categories.slice(0, 5).map((item, idx) => {
              const image =
                item.image ||
                categoryImageMap[item.slug] ||
                defaultCategoryImage;

              return (
                <Reveal key={item.id} delay={(idx % 5) * 70}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(item)}
                    className="w-full h-full group flex flex-col rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition text-left cursor-pointer"
                  >
                    {/* Foto Kategori */}
                    <div className="w-full aspect-square overflow-hidden bg-slate-200">
                      <img
                        src={image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Bar Label Biru di Bawah */}
                    <div className="w-full bg-[#113F7C] group-hover:bg-[#0D3263] py-3.5 px-2 text-center transition-colors">
                      <span className="text-xs sm:text-sm font-semibold text-white">
                        {item.name}
                      </span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
