import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import Reveal from '../../components/ui/Reveal';
import {
  getCartItems,
  removeFromCart,
  setAllCartSelected,
  toggleCartItemSelected,
  updateCartQuantity,
} from '../../services/cart';

const defaultProductImage =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80';

export default function Keranjang() {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => getCartItems());
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectMode, setSelectMode] = useState(false);

  const handleQtyChange = (productId, delta) => {
    setItems(updateCartQuantity(productId, delta));
  };

  const handleRemove = (productId) => {
    setItems(removeFromCart(productId));
  };

  const handleToggleSelect = (productId) => {
    setItems(toggleCartItemSelected(productId));
  };

  const handleToggleSelectMode = () => {
    if (selectMode) {
      setSelectMode(false);
      setItems(setAllCartSelected(true));
    } else {
      setSelectMode(true);
    }
  };

  // Filter berdasarkan kata kunci pencarian (nama toko / nama produk)
  const filteredItems = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.umkm_name?.toLowerCase().includes(q) ||
        item.umkm_location?.toLowerCase().includes(q)
    );
  }, [items, searchKeyword]);

  // Kelompokkan item keranjang berdasarkan toko UMKM
  const groupedByStore = useMemo(() => {
    const map = new Map();
    filteredItems.forEach((item) => {
      const key = String(item.umkm_id || item.umkm_name);
      if (!map.has(key)) {
        map.set(key, {
          umkm_id: item.umkm_id,
          umkm_name: item.umkm_name,
          umkm_slug: item.umkm_slug,
          umkm_location: item.umkm_location,
          items: [],
        });
      }
      map.get(key).items.push(item);
    });
    return Array.from(map.values());
  }, [filteredItems]);

  const activeItems = items.filter((item) => (selectMode ? item.selected : true));
  const totalSelectedProducts = activeItems.length;
  const totalAmount = activeItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  const handleCheckout = () => {
    if (totalSelectedProducts === 0) return;
    alert(
      `Melanjutkan pembayaran untuk ${totalSelectedProducts} produk (Total Rp ${totalAmount.toLocaleString('id-ID')}).`
    );
  };

  // Banner Atas: Judul "Keranjang" + Search Bar "Cari toko..." sesuai desain Figma
  const cartHeaderBanner = (
    <div className="pt-4 pb-2 flex flex-col gap-6 sm:gap-8">
      <h1 className="font-primary font-bold text-4xl sm:text-heading-1 md:text-[64px] leading-tight text-black tracking-tight">
        Keranjang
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
          placeholder="Cari toko atau produk di keranjang..."
          className="w-full h-[42px] pl-13 pr-5 rounded-full bg-neutral-200 border border-primary-500 font-primary text-body-1 text-primary-500 placeholder:text-primary-500/45 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:bg-white transition"
        />
      </div>
    </div>
  );

  return (
    <UserLayout banner={cartHeaderBanner} onSearch={setSearchKeyword}>
      <div className="space-y-6 pb-10">
        {/* Header Daftar Komoditas + Tombol Pilih */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-primary font-semibold text-2xl sm:text-heading-3 text-[#151B2B] leading-tight">
            Komoditas Keranjang Belanja
          </h2>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleToggleSelectMode}
              className={`px-6 py-1.5 rounded-full font-primary font-semibold text-body-2 transition cursor-pointer ${
                selectMode
                  ? 'bg-neutral-200 text-primary-500 hover:bg-neutral-300'
                  : 'bg-primary-500 text-white hover:bg-primary-400'
              }`}
            >
              {selectMode ? 'Selesai' : 'Pilih'}
            </button>
          )}
        </div>

        {/* Konten Keranjang */}
        {items.length === 0 ? (
          <div className="bg-neutral-100 rounded-[32px] p-10 text-center border border-neutral-200/70">
            <p className="font-primary text-body-1 font-bold text-neutral-500">
              Keranjang belanja Anda masih kosong
            </p>
            <p className="mt-1.5 font-primary text-body-2 text-neutral-400">
              Yuk jelajahi produk dan komoditas UMKM desa di halaman Beranda.
            </p>
            <Link
              to="/beranda"
              className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-[15px] bg-primary-400 hover:bg-primary-500 text-white font-primary font-bold text-body-2 transition"
            >
              <span>Jelajahi Produk</span>
            </Link>
          </div>
        ) : groupedByStore.length === 0 ? (
          <p className="text-body-2 font-primary text-neutral-400 py-10 text-center">
            Tidak ada produk atau toko yang cocok dengan "{searchKeyword}".
          </p>
        ) : (
          <div className="space-y-6">
            {groupedByStore.map((group, groupIdx) => (
              <Reveal key={group.umkm_id || group.umkm_name} delay={groupIdx * 70}>
                <section className="bg-neutral-100 rounded-[32px] p-5 sm:p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4">
                  {/* Sentra / Store Header */}
                  <div className="pb-3 border-b border-[#EAEDFF] flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-5 h-5 text-[#006354] shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72"
                        />
                      </svg>
                      {group.umkm_slug ? (
                        <Link
                          to={`/toko/${encodeURIComponent(group.umkm_slug)}`}
                          className="font-primary font-semibold text-body-1 text-[#151B2B] hover:text-primary-400 transition"
                        >
                          {group.umkm_name}
                          {group.umkm_location ? ` - ${group.umkm_location}` : ''}
                        </Link>
                      ) : (
                        <span className="font-primary font-semibold text-body-1 text-[#151B2B]">
                          {group.umkm_name}
                          {group.umkm_location ? ` - ${group.umkm_location}` : ''}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-body-3 text-[#424656]">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                        />
                      </svg>
                      <span>Dikirim langsung dari UMKM desa</span>
                    </div>
                  </div>

                  {/* Daftar Item di Toko Ini */}
                  <div className="space-y-3">
                    {group.items.map((item) => {
                      const lineTotal = Number(item.price || 0) * item.quantity;

                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          {/* Kiri: Checkbox (opsional) + Foto + Info Produk */}
                          <div className="flex items-center gap-4 min-w-0">
                            {selectMode && (
                              <input
                                type="checkbox"
                                checked={Boolean(item.selected)}
                                onChange={() => handleToggleSelect(item.id)}
                                className="w-4 h-4 accent-primary-400 cursor-pointer shrink-0"
                              />
                            )}

                            <Link
                              to={item.slug ? `/produk/${encodeURIComponent(item.slug)}` : '#'}
                              className="w-20 h-20 rounded-lg overflow-hidden bg-neutral-100 shadow-xs shrink-0 block"
                            >
                              <img
                                src={item.image || defaultProductImage}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </Link>

                            <div className="min-w-0">
                              <Link
                                to={item.slug ? `/produk/${encodeURIComponent(item.slug)}` : '#'}
                                className="font-primary font-bold text-body-2 text-[#191C1E] hover:text-primary-400 transition line-clamp-1"
                              >
                                {item.name}
                              </Link>
                              {item.category_name && (
                                <p className="text-body-3 text-[#424656] mt-0.5">
                                  Kategori : {item.category_name}
                                </p>
                              )}
                              <p className="mt-2 flex items-baseline gap-1">
                                <span className="font-primary font-semibold text-body-2 text-[#004CCA]">
                                  Rp {Number(item.price || 0).toLocaleString('id-ID')}
                                </span>
                                <span className="text-body-3 text-[#424656]">
                                  / {item.unit || 'pcs'}
                                </span>
                              </p>
                            </div>
                          </div>

                          {/* Kanan: Subtotal + Pengatur Jumlah + Hapus */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                            <span className="font-primary font-semibold text-body-2 text-[#151B2B]">
                              Rp {lineTotal.toLocaleString('id-ID')}
                            </span>

                            <div className="flex items-center gap-1.5 bg-white shadow-xs border border-neutral-200/70 rounded-full px-2 py-1">
                              <button
                                type="button"
                                onClick={() => handleQtyChange(item.id, -1)}
                                aria-label="Kurangi jumlah"
                                className="w-6 h-6 rounded-full bg-[#EAEDFF] hover:bg-primary-100 text-[#151B2B] font-bold text-xs flex items-center justify-center transition cursor-pointer"
                              >
                                -
                              </button>
                              <span className="min-w-[24px] text-center font-primary font-semibold text-body-2 text-[#151B2B]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQtyChange(item.id, 1)}
                                aria-label="Tambah jumlah"
                                className="w-6 h-6 rounded-full bg-[#EAEDFF] hover:bg-primary-100 text-[#151B2B] font-bold text-xs flex items-center justify-center transition cursor-pointer"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemove(item.id)}
                                aria-label="Hapus produk"
                                className="ml-1.5 p-1 text-[#737687] hover:text-red-600 transition cursor-pointer"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Tombol Periksa di Kanan Bawah Kartu Toko */}
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        group.umkm_slug
                          ? navigate(`/toko/${encodeURIComponent(group.umkm_slug)}`)
                          : navigate('/toko')
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-[15px] bg-primary-400 hover:bg-primary-500 border border-primary-500 text-neutral-100 font-primary font-bold text-body-2 transition cursor-pointer"
                    >
                      <span>Periksa</span>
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
                </section>
              </Reveal>
            ))}

            {/* Bar Ringkasan Bawah: Total Produk & Tombol Bayar */}
            <div className="pt-4 flex flex-wrap items-center justify-end gap-4">
              <div className="px-6 py-3.5 rounded-[15px] bg-tertiary-100 border border-tertiary-100 text-tertiary-300 font-primary font-bold text-lg text-center">
                <span>Total : {totalSelectedProducts} produk</span>
                <span className="block text-body-3 font-semibold text-tertiary-400">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </span>
              </div>

              <button
                type="button"
                disabled={totalSelectedProducts === 0}
                onClick={handleCheckout}
                className="px-8 py-4 rounded-[15px] bg-tertiary-300 hover:bg-tertiary-400 disabled:opacity-50 border border-tertiary-300 text-neutral-100 font-primary font-bold text-2xl inline-flex items-center justify-center gap-3 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Bayar</span>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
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
        )}
      </div>
    </UserLayout>
  );
}
