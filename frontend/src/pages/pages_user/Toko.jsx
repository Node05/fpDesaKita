import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import Reveal from '../../components/ui/Reveal';
import { getUmkm } from '../../services/api';

const defaultStoreImage =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80';

export default function Toko() {
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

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
          setError(err.message || 'Gagal memuat daftar toko.');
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

  const filteredStores = stores.filter((store) => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) return true;
    const lokasi = [store.village, store.district].filter(Boolean).join(', ').toLowerCase();
    return (
      store.name?.toLowerCase().includes(keyword) ||
      lokasi.includes(keyword) ||
      store.phone?.toLowerCase().includes(keyword)
    );
  });

  // Bagian Atas: Judul "Toko" + Search Bar "Cari toko..." sesuai desain Figma
  const storeHeaderBanner = (
    <div className="pt-4 pb-2 flex flex-col gap-6 sm:gap-8">
      <h1 className="font-primary font-bold text-4xl sm:text-heading-1 md:text-[64px] leading-tight text-black tracking-tight">
        Toko
      </h1>

      <div className="relative flex items-center w-full">
        <svg
          className="w-5 h-5 text-black absolute left-5 pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
          />
        </svg>
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="Cari toko..."
          className="w-full h-[42px] pl-13 pr-5 rounded-full bg-neutral-200 border border-primary-500 font-primary text-body-1 text-primary-500 placeholder:text-primary-500/45 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:bg-white transition"
        />
      </div>
    </div>
  );

  return (
    <UserLayout banner={storeHeaderBanner} onSearch={setSearchKeyword}>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-neutral-100 border border-neutral-200 rounded-[15px] p-4 animate-pulse"
            >
              <div className="w-full aspect-square rounded-[24px] bg-neutral-200" />
              <div className="mt-4 h-4 bg-neutral-200 rounded w-3/4" />
              <div className="mt-2 h-3 bg-neutral-200 rounded w-1/3" />
              <div className="mt-4 h-3 bg-neutral-200 rounded w-1/2" />
              <div className="mt-2 h-3 bg-neutral-200 rounded w-2/3" />
              <div className="mt-5 flex justify-end">
                <div className="h-9 w-28 bg-neutral-200 rounded-[15px]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="text-body-2 font-primary text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {error}
        </p>
      ) : filteredStores.length === 0 ? (
        <p className="text-body-2 font-primary text-neutral-400 py-12 text-center">
          {searchKeyword
            ? `Toko "${searchKeyword}" tidak ditemukan.`
            : 'Belum ada toko UMKM aktif yang terdaftar.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store, idx) => {
            const rating = store.rating ?? 5;
            const image = store.logo_path || defaultStoreImage;
            const locationText =
              [store.village, store.district].filter(Boolean).join(', ') ||
              'Lokasi belum tersedia';

            return (
              <Reveal key={store.id} delay={(idx % 3) * 70} className="h-full">
                <div className="h-full bg-neutral-100 border border-neutral-200 rounded-[15px] shadow-[0_2px_7px_rgba(0,0,0,0.22)] hover:shadow-[0_6px_16px_rgba(0,0,0,0.25)] transition p-4 flex flex-col">
                  {/* Foto Toko */}
                  <div className="w-full aspect-square rounded-[24px] overflow-hidden bg-[#F2F3FF] shadow-xs">
                    <img
                      src={image}
                      alt={store.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Nama Toko */}
                  <h2 className="mt-3.5 font-primary font-semibold text-body-1 leading-[22px] text-[#151B2B] line-clamp-1">
                    {store.name}
                  </h2>

                  {/* Bintang 5 */}
                  <div className="mt-1 flex items-center gap-[3px]">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <svg
                        key={starIdx}
                        className={`w-[15px] h-[15px] ${
                          starIdx < rating ? 'text-[#FFC800]' : 'text-neutral-200'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>

                  {/* Nomor Telepon & Lokasi */}
                  <div className="mt-3 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-body-3 font-primary font-semibold text-[#151B2B]">
                      <svg
                        className="w-4 h-4 shrink-0 text-black"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z"
                        />
                      </svg>
                      <span className="truncate">
                        {store.phone || 'Belum ada nomor kontak'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-body-3 font-primary font-semibold text-[#151B2B]">
                      <svg
                        className="w-4 h-4 shrink-0 text-black"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fillRule="evenodd"
                          d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="truncate">{locationText}</span>
                    </div>
                  </div>

                  {/* Tombol Lihat Toko di Kanan Bawah */}
                  <div className="mt-auto pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(`/toko/${encodeURIComponent(store.slug)}`)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-[15px] bg-primary-400 hover:bg-primary-500 border border-primary-500 text-neutral-100 font-primary font-bold text-body-2 leading-[18px] transition cursor-pointer"
                    >
                      <span>Lihat Toko</span>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        viewBox="0 0 24 24"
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
              </Reveal>
            );
          })}
        </div>
      )}
    </UserLayout>
  );
}
