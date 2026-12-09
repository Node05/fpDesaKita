import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Reveal from '../../components/ui/Reveal';
import {
  createOrGetChatConversation,
  getAuthToken,
  getUmkmBySlug,
} from '../../services/api';
import { addToCart } from '../../services/cart';

const defaultStoreImage =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80';

const defaultProductImage =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80';

const sampleReviews = [
  {
    id: 1,
    author: 'Dewi Puspitasari',
    time: '2 hari lalu',
    rating: 5,
    comment:
      'Produk diterima dalam kondisi sangat baik, pengemasan rapi dan pengiriman cepat. Kualitas hasil UMKM desa memang tidak kalah.',
  },
  {
    id: 2,
    author: 'Bambang Hendrawan',
    time: '5 hari lalu',
    rating: 5,
    comment:
      'Respon penjual sangat ramah dan jelas. Barang sesuai deskripsi dan harga terjangkau karena langsung dari produsen lokal.',
  },
];

function getGoogleMapsUrl(store) {
  if (!store) return '#';
  if (store.latitude && store.longitude) {
    return `https://www.google.com/maps/search/?api=1&query=${store.latitude},${store.longitude}`;
  }
  const query = [store.name, store.address, store.village, store.district]
    .filter(Boolean)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function formatWhatsAppUrl(phone, storeName) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const text = encodeURIComponent(
    `Halo ${storeName}, saya ingin bertanya mengenai produk Anda di DesaKita.`
  );
  return `https://wa.me/${intl}?text=${text}`;
}

export default function DetailToko() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [store, setStore] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    async function fetchStore() {
      try {
        setLoading(true);
        setError('');
        const data = await getUmkmBySlug(slug);
        if (isMounted) {
          setStore(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Gagal memuat detail toko.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchStore();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleAddToCart = (product) => {
    if (!store) return;
    addToCart(
      {
        ...product,
        umkm_id: store.id,
        umkm_name: store.name,
        umkm_slug: store.slug,
        umkm_village: store.village,
        umkm_district: store.district,
        umkm_phone: store.phone,
      },
      1
    );
    setNotice(`Berhasil menambahkan 1x ${product.name} ke keranjang.`);
  };

  const handleInAppChat = async () => {
    if (!store?.id) return;
    if (!getAuthToken()) {
      navigate('/login');
      return;
    }
    try {
      setNotice('');
      const res = await createOrGetChatConversation({ umkmId: store.id });
      if (res?.conversationId) {
        navigate(`/chat/${res.conversationId}`);
      }
    } catch (err) {
      setNotice(err.message || 'Gagal memulai percakapan dengan toko ini.');
    }
  };

  const isLoggedIn = Boolean(getAuthToken());

  const products = Array.isArray(store?.products) ? store.products : [];
  const filteredProducts = products.filter((item) =>
    item.name.toLowerCase().includes(searchKeyword.trim().toLowerCase())
  );

  const locationText = store
    ? [store.village, store.district].filter(Boolean).join(', ')
    : '';
  const fullAddress = store
    ? [store.address, store.village, store.district].filter(Boolean).join(', ')
    : '';

  const mapsUrl = getGoogleMapsUrl(store);
  const whatsappUrl = store ? formatWhatsAppUrl(store.phone, store.name) : null;

  return (
    <div className="min-h-screen bg-neutral-100/60 font-primary text-neutral-500 flex flex-col">
      <Navbar isLoggedIn={true} onSearch={setSearchKeyword} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {/* Bar Atas: Kembali + Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-neutral-200">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-body-2 font-semibold text-neutral-400 hover:text-primary-400 transition cursor-pointer"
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
                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
              />
            </svg>
            <span>Kembali</span>
          </button>

          {store && (
            <nav className="flex items-center gap-2 text-body-3 text-neutral-300">
              <Link to="/beranda" className="hover:text-primary-400 transition">
                Beranda
              </Link>
              <span>/</span>
              <Link to="/toko" className="hover:text-primary-400 transition">
                Toko
              </Link>
              <span>/</span>
              <span className="text-neutral-500 font-semibold truncate max-w-[200px] sm:max-w-xs">
                {store.name}
              </span>
            </nav>
          )}
        </div>

        {loading ? (
          <div className="mt-8 space-y-6 animate-pulse">
            <div className="h-36 rounded-2xl bg-white border border-neutral-200" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 rounded-2xl bg-white border border-neutral-200"
                />
              ))}
            </div>
          </div>
        ) : error || !store ? (
          <div className="my-14 max-w-md mx-auto bg-white rounded-2xl border border-neutral-200 p-8 text-center">
            <p className="text-body-1 font-bold text-neutral-500">
              {error || 'Toko UMKM tidak ditemukan.'}
            </p>
            <Link
              to="/toko"
              className="mt-5 inline-flex items-center px-5 py-2.5 rounded-lg bg-primary-400 text-white text-body-2 font-bold hover:bg-primary-500 transition"
            >
              Lihat Daftar Toko
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Store Header Card */}
            <Reveal>
              <section className="bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <img
                    src={store.logo_path || defaultStoreImage}
                    alt={store.name}
                    className="w-20 h-20 rounded-2xl object-cover border border-neutral-200 shrink-0 bg-neutral-100"
                  />

                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold text-primary-500 leading-snug tracking-tight">
                      {store.name}
                    </h1>

                    {store.description && (
                      <p className="mt-1 text-body-2 text-neutral-400 leading-relaxed max-w-2xl">
                        {store.description}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-body-3 text-neutral-400">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-primary-400 hover:text-primary-500 hover:underline transition"
                      >
                        <svg
                          className="w-4 h-4 text-tertiary-300 shrink-0"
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
                        <span>{locationText || 'Lihat Lokasi di Maps'}</span>
                        <span>↗</span>
                      </a>

                      <span>•</span>

                      <span className="inline-flex items-center gap-1">
                        <svg
                          className="w-3.5 h-3.5 text-[#F59E0B]"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <strong className="font-semibold text-neutral-500">4.9</strong>
                        <span>({sampleReviews.length} ulasan)</span>
                      </span>

                      <span>•</span>

                      <span>Buka 07.00 – 17.00 WIB</span>
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi Toko: Chat In-App + Buka Maps */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleInAppChat}
                    className="h-10 px-5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-2 font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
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
                    <span>Chat Penjual</span>
                  </button>

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 px-4 rounded-lg border border-neutral-200 hover:border-primary-400 text-neutral-500 hover:text-primary-400 text-body-2 font-semibold inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <span>Buka Maps ↗</span>
                  </a>
                </div>
              </section>
            </Reveal>

            {notice && (
              <div className="flex items-center justify-between gap-3 text-body-3 font-semibold text-tertiary-400 bg-tertiary-100/35 border border-tertiary-200 rounded-xl px-4 py-3">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice('')}
                  className="text-tertiary-400 hover:underline cursor-pointer shrink-0"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* Katalog Produk */}
            <section>
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="text-xl font-bold text-primary-500 tracking-tight">
                  Katalog Produk
                </h2>
                <span className="text-body-3 text-neutral-400">
                  {filteredProducts.length} produk tersedia
                </span>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="py-12 text-center bg-white rounded-2xl border border-neutral-200">
                  <p className="text-body-2 text-neutral-400">
                    {searchKeyword
                      ? `Produk "${searchKeyword}" tidak ditemukan di toko ini.`
                      : 'Toko ini belum memiliki produk yang ditampilkan.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {filteredProducts.map((product, idx) => (
                    <Reveal key={product.id} delay={(idx % 4) * 60} className="h-full">
                      <article className="h-full bg-white rounded-2xl border border-neutral-200 hover:border-primary-200 hover:shadow-md transition overflow-hidden flex flex-col">
                        <Link
                          to={`/produk/${encodeURIComponent(product.slug)}`}
                          className="block w-full aspect-square bg-neutral-100 overflow-hidden"
                        >
                          <img
                            src={product.image || defaultProductImage}
                            alt={product.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </Link>

                        <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                          <div>
                            <p className="text-body-3 font-medium text-tertiary-300 truncate">
                              {product.category_name}
                            </p>
                            <Link to={`/produk/${encodeURIComponent(product.slug)}`}>
                              <h3 className="mt-0.5 text-body-2 font-bold text-neutral-500 hover:text-primary-400 transition line-clamp-2 min-h-[40px]">
                                {product.name}
                              </h3>
                            </Link>
                            <p className="mt-1.5 flex items-baseline gap-1">
                              <span className="text-body-1 font-extrabold text-primary-500">
                                Rp {Number(product.price || 0).toLocaleString('id-ID')}
                              </span>
                              <span className="text-body-3 text-neutral-400">
                                / {product.unit || 'pcs'}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="w-full h-9 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-3 font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <span>+ Keranjang</span>
                          </button>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </section>

            {/* Bagian Bawah 2 Kolom: Ulasan Pembeli & Informasi Toko */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {/* Ulasan Pembeli */}
              <Reveal className="lg:col-span-8 bg-white rounded-2xl border border-neutral-200 p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200">
                  <h3 className="text-body-1 font-bold text-primary-500">
                    Ulasan Pembeli
                  </h3>
                  <span className="text-body-3 font-semibold text-neutral-400">
                    {sampleReviews.length} ulasan terbaru
                  </span>
                </div>

                <div className="divide-y divide-neutral-200">
                  {sampleReviews.map((review) => (
                    <div key={review.id} className="py-4 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-body-2 font-bold text-neutral-500">
                          {review.author}
                        </span>
                        <span className="text-body-3 text-neutral-400">
                          {review.time}
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <svg
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < review.rating ? 'text-[#F59E0B]' : 'text-neutral-200'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>

                      <p className="text-body-2 text-neutral-400 leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Informasi Toko */}
              <Reveal
                delay={100}
                className="lg:col-span-4 bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <h3 className="text-body-1 font-bold text-primary-500 pb-4 border-b border-neutral-200">
                    Informasi Toko
                  </h3>

                  <div className="mt-4 space-y-3.5 text-body-3">
                    <div>
                      <p className="font-semibold text-neutral-500">Alamat Lengkap</p>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 block text-neutral-400 hover:text-primary-400 hover:underline leading-relaxed transition"
                      >
                        {fullAddress || 'Alamat belum tersedia'} ↗
                      </a>
                    </div>

                    <div>
                      <p className="font-semibold text-neutral-500">Pengelola UMKM</p>
                      <p className="mt-0.5 text-neutral-400">{store.owner_name}</p>
                    </div>

                    <div>
                      <p className="font-semibold text-neutral-500">Kontak Telepon</p>
                      <p className="mt-0.5 text-neutral-400">
                        {store.phone || 'Belum tersedia'}
                      </p>
                    </div>

                    <div>
                      <p className="font-semibold text-neutral-500">Layanan Kirim</p>
                      <p className="mt-0.5 text-neutral-400">
                        Kurir Desa, JNE, SiCepat, AnterAja
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full h-10 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-3 font-bold inline-flex items-center justify-center gap-2 transition"
                  >
                    <span>Lihat Lokasi di Google Maps ↗</span>
                  </a>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full h-10 rounded-lg border border-neutral-200 hover:border-tertiary-300 text-neutral-500 hover:text-tertiary-400 text-body-3 font-semibold inline-flex items-center justify-center gap-2 transition"
                    >
                      <span>Kontak via WhatsApp</span>
                    </a>
                  )}
                </div>
              </Reveal>
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
