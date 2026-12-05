import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Reveal from '../../components/ui/Reveal';
import { getAuthToken, getUmkmBySlug } from '../../services/api';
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
      'Produk diterima dalam kondisi sangat baik, pengemasan rapi dan pengiriman cepat. Kualitas hasil UMKM desa memang tidak kalah!',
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
  const [cartNotice, setCartNotice] = useState('');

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
    setCartNotice(`Berhasil menambahkan 1x ${product.name} ke keranjang.`);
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

  const whatsappUrl = store ? formatWhatsAppUrl(store.phone, store.name) : null;

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500 flex flex-col">
      <Navbar isLoggedIn={isLoggedIn} onSearch={setSearchKeyword} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-9">
        {/* Tombol Kembali */}
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-[#001D59] hover:bg-primary-500 text-white font-primary font-bold text-body-1 shadow-sm transition cursor-pointer"
          >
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
                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
              />
            </svg>
            <span>Kembali</span>
          </button>
        </div>

        {loading ? (
          <div className="mt-6 space-y-6 animate-pulse">
            <div className="h-36 rounded-xl bg-neutral-200/70" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-72 rounded-xl bg-neutral-100" />
              ))}
            </div>
          </div>
        ) : error || !store ? (
          <div className="my-14 max-w-md mx-auto text-center">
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
          <div className="mt-6 space-y-8">
            {/* Store Header Card & Profile Overview */}
            <Reveal>
              <section className="bg-neutral-200/80 rounded-xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  {/* Avatar Toko + Centang Hijau */}
                  <div className="relative w-20 h-20 shrink-0">
                    <img
                      src={store.logo_path || defaultStoreImage}
                      alt={store.name}
                      className="w-20 h-20 rounded-xl object-cover shadow-xs bg-white"
                    />
                    <span
                      title="UMKM Terverifikasi"
                      className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full bg-[#004118] text-white flex items-center justify-center border-2 border-white"
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    </span>
                  </div>

                  {/* Nama, Lokasi, Rating, Jam Buka */}
                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-[22px] font-bold text-[#001D59] leading-7 tracking-tight truncate">
                      {store.name}
                    </h1>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-body-3 text-[#444652]">
                      <span className="inline-flex items-center gap-1">
                        <svg className="w-3.5 h-3.5 text-[#0058BB]" fill="currentColor" viewBox="0 0 24 24">
                          <path
                            fillRule="evenodd"
                            d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span>{locationText || 'Desa Lokal'}</span>
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <svg className="w-3.5 h-3.5 text-[#F59E0B]" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <strong className="font-semibold text-[#191C1E]">4.9</strong>
                        <span className="text-[#747683]">({sampleReviews.length} ulasan)</span>
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <svg className="w-3.5 h-3.5 text-[#004118]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                        </svg>
                        <span>Buka 07.00 – 17.00 WIB</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tombol Chat Penjual */}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#003087] hover:bg-primary-500 text-white text-body-2 font-semibold shadow-xs transition shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
                      />
                    </svg>
                    <span>Chat Penjual</span>
                  </a>
                )}
              </section>
            </Reveal>

            {/* Katalog Produk */}
            <section>
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="text-lg font-bold text-[#191C1E] tracking-tight">
                  Katalog Produk
                </h2>
                <span className="text-body-3 text-neutral-400">
                  {filteredProducts.length} produk tersedia
                </span>
              </div>

              {cartNotice && (
                <div className="mb-4 text-body-3 font-semibold text-tertiary-400 bg-tertiary-100/35 border border-tertiary-200 rounded-lg px-4 py-2.5">
                  {cartNotice}
                </div>
              )}

              {filteredProducts.length === 0 ? (
                <div className="py-12 text-center bg-neutral-100/70 rounded-xl border border-neutral-200">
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
                      <article className="h-full bg-neutral-100 rounded-xl shadow-xs hover:shadow-md transition overflow-hidden flex flex-col border border-neutral-200/70">
                        <Link
                          to={`/produk/${encodeURIComponent(product.slug)}`}
                          className="block w-full aspect-square bg-[#ECEEF0] overflow-hidden"
                        >
                          <img
                            src={product.image || defaultProductImage}
                            alt={product.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </Link>

                        <div className="p-3 flex flex-col flex-1 justify-between gap-2.5">
                          <div>
                            <p className="text-body-3 text-[#747683] truncate">
                              {product.category_name}
                            </p>
                            <Link to={`/produk/${encodeURIComponent(product.slug)}`}>
                              <h3 className="mt-0.5 text-base font-semibold text-[#191C1E] hover:text-primary-400 transition line-clamp-1">
                                {product.name}
                              </h3>
                            </Link>
                            <p className="mt-1 flex items-baseline gap-1">
                              <span className="text-lg font-bold text-[#001D59]">
                                Rp {Number(product.price || 0).toLocaleString('id-ID')}
                              </span>
                              <span className="text-body-3 text-[#747683]">
                                / {product.unit || 'pcs'}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="w-full py-1.5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-3 font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                              />
                            </svg>
                            <span>+ Keranjang</span>
                          </button>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </section>

            {/* Bottom Two-Column Split: Ulasan Pembeli & Informasi Toko */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {/* Ulasan Pembeli (2/3) */}
              <Reveal className="lg:col-span-8 bg-neutral-200/80 rounded-xl p-5 shadow-xs flex flex-col">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <h3 className="text-lg font-bold text-[#191C1E]">
                    Ulasan Pembeli
                  </h3>
                  <span className="text-body-3 font-semibold text-[#0058BB]">
                    {sampleReviews.length} ulasan terbaru
                  </span>
                </div>

                <div className="space-y-3">
                  {sampleReviews.map((review) => (
                    <div
                      key={review.id}
                      className="bg-white/75 rounded-lg p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-body-3 font-semibold text-[#191C1E]">
                            {review.author}
                          </span>
                          <span className="text-[11px] font-semibold text-[#004118]">
                            • Pembeli Terverifikasi
                          </span>
                        </div>
                        <span className="text-body-3 text-[#747683]">{review.time}</span>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <svg
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.rating ? 'text-[#F59E0B]' : 'text-neutral-200'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>

                      <p className="text-body-3 text-[#444652] leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Informasi Toko (1/3) */}
              <Reveal delay={100} className="lg:col-span-4 bg-neutral-200/80 rounded-xl p-5 shadow-xs flex flex-col justify-between gap-5">
                <div className="space-y-3.5">
                  <h3 className="text-lg font-bold text-[#191C1E]">
                    Informasi Toko
                  </h3>

                  <div className="space-y-3 text-body-3">
                    <div className="flex items-start gap-2.5">
                      <svg className="w-4 h-4 text-[#0058BB] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72" />
                      </svg>
                      <div>
                        <p className="font-semibold text-[#191C1E]">{store.name}</p>
                        <p className="text-[#444652] leading-relaxed">{fullAddress}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <svg className="w-4 h-4 text-[#004118] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-[#191C1E]">WhatsApp Toko</p>
                        <p className="text-[#444652]">{store.phone || 'Belum tersedia'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <svg className="w-4 h-4 text-[#0058BB] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                      </svg>
                      <div>
                        <p className="font-semibold text-[#191C1E]">Layanan Kirim</p>
                        <p className="text-[#444652]">Kurir Desa, JNE, SiCepat, AnterAja</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <svg className="w-4 h-4 text-[#747683] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-[#191C1E]">Pengelola UMKM</p>
                        <p className="text-[#444652]">{store.owner_name}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 rounded-lg bg-[#004118] hover:bg-[#003312] text-white text-body-3 font-semibold inline-flex items-center justify-center gap-2 transition"
                  >
                    <span>Hubungi via WhatsApp</span>
                  </a>
                )}
              </Reveal>
            </section>

            {/* Kembali ke atas */}
            <div className="pt-6 border-t border-neutral-200 flex justify-end">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-body-3 font-semibold text-[#0058BB] hover:underline cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
                </svg>
                <span>Kembali ke atas</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
