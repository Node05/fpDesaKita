import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import Reveal from '../../components/ui/Reveal';
import {
  createOrGetChatConversation,
  getAuthToken,
  getUmkm,
} from '../../services/api';

const defaultStoreImage =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80';

function getGoogleMapsUrl(store) {
  if (store.latitude && store.longitude) {
    return `https://www.google.com/maps/search/?api=1&query=${store.latitude},${store.longitude}`;
  }
  const query = [store.name, store.address, store.village, store.district]
    .filter(Boolean)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function Toko() {
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [chatNotice, setChatNotice] = useState('');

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
    const lokasi = [store.address, store.village, store.district]
      .filter(Boolean)
      .join(', ')
      .toLowerCase();
    return (
      store.name?.toLowerCase().includes(keyword) ||
      store.description?.toLowerCase().includes(keyword) ||
      lokasi.includes(keyword)
    );
  });

  const handleInAppChatClick = async (store) => {
    if (!store?.id) return;
    if (!getAuthToken()) {
      navigate('/login');
      return;
    }
    try {
      setChatNotice('');
      const res = await createOrGetChatConversation({ umkmId: store.id });
      if (res?.conversationId) {
        navigate(`/chat/${res.conversationId}`);
      }
    } catch (err) {
      setChatNotice(err.message || `Gagal membuka chat dengan ${store.name}.`);
    }
  };

  // Header bersih & modern di atas daftar toko
  const storeHeaderBanner = (
    <div className="pt-2 pb-2 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 pb-6">
      <div>
        <h1 className="font-primary font-bold text-3xl sm:text-heading-2 text-primary-500 tracking-tight">
          Toko UMKM Desa
        </h1>
        <p className="mt-1 text-body-2 font-primary text-neutral-400">
          Temukan dan kunjungi langsung pelaku usaha lokal terverifikasi di sekitar desa.
        </p>
      </div>

      <div className="relative flex items-center w-full md:w-80">
        <svg
          className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none"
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
          placeholder="Cari nama toko atau desa..."
          className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-neutral-200 font-primary text-body-2 text-neutral-500 placeholder:text-neutral-300 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition"
        />
      </div>
    </div>
  );

  return (
    <UserLayout banner={storeHeaderBanner} onSearch={setSearchKeyword}>
      <div className="space-y-5">
        {chatNotice && (
          <div className="flex items-center justify-between gap-3 text-body-3 font-primary text-primary-500 bg-primary-100/25 border border-primary-200 rounded-xl px-4 py-3">
            <span>{chatNotice}</span>
            <button
              type="button"
              onClick={() => setChatNotice('')}
              className="text-primary-400 hover:text-primary-500 font-bold cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="flex items-center justify-between text-body-3 font-primary text-neutral-400">
            <span>
              Menampilkan{' '}
              <strong className="font-semibold text-neutral-500">
                {filteredStores.length}
              </strong>{' '}
              toko UMKM aktif
            </span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-neutral-200 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-[4/3] bg-neutral-100" />
                <div className="p-4 space-y-2.5">
                  <div className="h-4 bg-neutral-100 rounded w-3/4" />
                  <div className="h-3 bg-neutral-100 rounded w-full" />
                  <div className="h-3 bg-neutral-100 rounded w-2/3" />
                  <div className="pt-3 flex gap-2">
                    <div className="h-9 bg-neutral-100 rounded-lg flex-1" />
                    <div className="h-9 bg-neutral-100 rounded-lg flex-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-body-2 font-primary text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        ) : filteredStores.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-2xl py-12 px-6 text-center">
            <p className="text-body-1 font-bold text-neutral-500">
              {searchKeyword
                ? `Toko "${searchKeyword}" tidak ditemukan`
                : 'Belum ada toko UMKM aktif'}
            </p>
            <p className="mt-1 text-body-2 text-neutral-400">
              Coba gunakan kata kunci nama toko atau desa yang berbeda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map((store, idx) => {
              const image = store.logo_path || defaultStoreImage;
              const locationText =
                [store.village, store.district].filter(Boolean).join(', ') ||
                'Lokasi belum tersedia';
              const mapsUrl = getGoogleMapsUrl(store);

              return (
                <Reveal key={store.id} delay={(idx % 3) * 70} className="h-full">
                  <article className="h-full bg-white border border-neutral-200 hover:border-primary-200 rounded-2xl hover:shadow-md transition overflow-hidden flex flex-col">
                    {/* Foto Toko */}
                    <Link
                      to={`/toko/${encodeURIComponent(store.slug)}`}
                      className="block w-full aspect-[4/3] overflow-hidden bg-neutral-100"
                    >
                      <img
                        src={image}
                        alt={store.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    {/* Konten Kartu */}
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/toko/${encodeURIComponent(store.slug)}`}
                          className="font-primary font-bold text-body-1 text-neutral-500 hover:text-primary-400 transition line-clamp-1"
                        >
                          {store.name}
                        </Link>
                        <span className="inline-flex items-center gap-1 text-body-3 font-semibold text-neutral-500 shrink-0">
                          <svg
                            className="w-3.5 h-3.5 text-[#F59E0B]"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          4.9
                        </span>
                      </div>

                      {store.description && (
                        <p className="mt-1.5 text-body-3 text-neutral-400 leading-relaxed line-clamp-2">
                          {store.description}
                        </p>
                      )}

                      {/* Alamat terhubung langsung ke Google Maps */}
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Buka lokasi di Google Maps"
                        className="mt-3 inline-flex items-start gap-1.5 text-body-3 font-medium text-neutral-400 hover:text-primary-400 transition group"
                      >
                        <svg
                          className="w-4 h-4 text-tertiary-300 shrink-0 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                          />
                        </svg>
                        <span className="group-hover:underline line-clamp-1">
                          {locationText}
                        </span>
                        <span className="text-[11px] text-primary-400 shrink-0">↗</span>
                      </a>

                      {/* Tombol Aksi: Chat (In-App nanti) + Lihat Toko */}
                      <div className="mt-auto pt-4 border-t border-neutral-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleInAppChatClick(store)}
                          className="h-9 px-3 rounded-lg border border-neutral-200 hover:border-primary-400 text-neutral-500 hover:text-primary-400 font-primary font-semibold text-body-3 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
                            />
                          </svg>
                          <span>Chat</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/toko/${encodeURIComponent(store.slug)}`)
                          }
                          className="flex-1 h-9 px-4 rounded-lg bg-primary-400 hover:bg-primary-500 text-white font-primary font-bold text-body-3 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <span>Lihat Toko</span>
                          <svg
                            className="w-3.5 h-3.5"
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
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  );
}
