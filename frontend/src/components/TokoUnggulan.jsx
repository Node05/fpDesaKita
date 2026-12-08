import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken, getUmkm } from '../services/api';
import Reveal from './ui/Reveal';

const defaultStoreImage =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80';

export default function TokoUnggulan({ onSelectStore }) {
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleStoreClick = (store) => {
    if (!getAuthToken()) {
      navigate('/login', {
        state: {
          successMessage: 'Silakan masuk terlebih dahulu untuk melihat detail toko UMKM.',
        },
      });
      return;
    }

    if (onSelectStore) {
      onSelectStore(store);
    } else {
      navigate(`/toko/${encodeURIComponent(store.slug)}`);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchStores() {
      try {
        setLoading(true);
        setError('');
        const data = await getUmkm();
        if (isMounted) {
          setStores(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Gagal memuat data toko UMKM.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchStores();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="w-full bg-[#F8FAFC] py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <Reveal>
          <p className="text-xs font-medium text-slate-600">
            Toko Unggulan
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F9D8A] tracking-tight">
            Temukan Toko Lokal Terbaik
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Pilih toko yang menarik untuk Anda.
          </p>
        </Reveal>

        {/* Status Loading / Error / Kosong / Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-4/3 bg-slate-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mt-8 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        ) : stores.length === 0 ? (
          <p className="mt-8 text-sm text-slate-500">
            Belum ada toko UMKM aktif yang terdaftar.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stores.slice(0, 4).map((store, idx) => {
              const rating = store.rating ?? 5;
              const image = store.logo_path || defaultStoreImage;

              return (
                <Reveal key={store.id} delay={(idx % 4) * 80} className="h-full">
                  <div
                    className="h-full group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col"
                  >
                  {/* Foto Toko */}
                  <div className="w-full aspect-4/3 overflow-hidden bg-slate-200">
                    <img
                      src={image}
                      alt={store.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Konten Kartu */}
                  <div className="p-4 flex flex-col flex-1">
                    {/* Rating 5 Bintang */}
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <svg
                          key={index}
                          className={`w-4 h-4 ${
                            index < rating ? 'text-amber-400' : 'text-slate-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>

                    {/* Nama & Deskripsi Toko */}
                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {store.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {store.description ||
                        [store.village, store.district].filter(Boolean).join(', ')}
                    </p>

                    {/* Tombol Lihat Toko di Kanan Bawah */}
                    <div className="mt-auto pt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleStoreClick(store)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#13469E] hover:bg-[#0F3880] rounded-full transition cursor-pointer"
                      >
                        <span>Lihat Toko</span>
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2.2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
