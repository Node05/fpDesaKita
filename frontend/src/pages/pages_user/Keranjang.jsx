import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import hapusKeranjangImg from '../../assets/hapus-keranjang.png';
import { getProducts } from '../../services/api';
import {
  getCartItems,
  removeFromCart,
  removeSelectedCartItems,
  setAllCartSelected,
  setStoreCartSelected,
  syncCartStocks,
  toggleCartItemSelected,
  updateCartQuantity,
} from '../../services/cart';

const defaultProductImage =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80';

export default function Keranjang() {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => getCartItems());
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    let active = true;
    getProducts()
      .then((freshProducts) => {
        if (active && Array.isArray(freshProducts)) {
          setItems(syncCartStocks(freshProducts));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleQtyChange = (productId, delta) => {
    setItems(updateCartQuantity(productId, delta));
  };

  const handleRequestRemoveItem = (item) => {
    setDeleteTarget({
      mode: 'single',
      id: item.id,
      name: item.name,
      store: item.umkm_name || item.store || 'UMKM DesaKita',
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.mode === 'single') {
      setItems(removeFromCart(deleteTarget.id));
    } else {
      setItems(removeSelectedCartItems());
    }
    setDeleteTarget(null);
  };

  const handleToggleSelect = (productId) => {
    setItems(toggleCartItemSelected(productId));
  };

  const allSelected = items.length > 0 && items.every((item) => item.selected !== false);

  const handleToggleAll = () => {
    setItems(setAllCartSelected(!allSelected));
  };

  const handleToggleStore = (storeKey, isStoreAllSelected) => {
    setItems(setStoreCartSelected(storeKey, !isStoreAllSelected));
  };

  const handleRequestRemoveSelected = () => {
    const selectedCount = items.filter((item) => item.selected !== false).length;
    if (selectedCount === 0) return;
    setDeleteTarget({
      mode: 'selected',
      count: selectedCount,
    });
  };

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

  const groupedByStore = useMemo(() => {
    const map = new Map();
    filteredItems.forEach((item) => {
      const key = String(item.umkm_id || item.umkm_name);
      if (!map.has(key)) {
        map.set(key, {
          key,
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

  const selectedItems = useMemo(
    () => items.filter((item) => item.selected !== false),
    [items]
  );

  const totalSelectedQty = useMemo(
    () => selectedItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0),
    [selectedItems]
  );

  const totalAmount = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [selectedItems]
  );

  const totalStoreCount = useMemo(() => {
    const set = new Set(items.map((i) => String(i.umkm_id || i.umkm_name)));
    return set.size;
  }, [items]);

  const handleCheckout = () => {
    if (selectedItems.length === 0) return;
    navigate('/pembayaran');
  };

  return (
    <UserLayout
      onSearch={setSearchKeyword}
      searchPlaceholder="Cari produk atau toko di keranjang..."
    >
      <section className="font-primary text-neutral-500 pb-10">
            {/* Header Halaman */}
            <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-neutral-200">
              <div>
                <h1 className="text-2xl sm:text-heading-3 font-bold text-primary-500 tracking-tight">
                  Keranjang Belanja
                </h1>
                <p className="mt-1 text-body-2 text-neutral-400">
                  {items.length > 0
                    ? `${items.length} jenis produk dari ${totalStoreCount} toko UMKM desa.`
                    : 'Simpan produk UMKM favorit Anda sebelum melanjutkan ke pembayaran.'}
                </p>
              </div>

              {searchKeyword && (
                <button
                  type="button"
                  onClick={() => setSearchKeyword('')}
                  className="text-body-3 font-bold text-primary-400 hover:text-primary-500 hover:underline cursor-pointer"
                >
                  Hapus filter "{searchKeyword}"
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="mt-8 bg-white rounded-2xl border border-neutral-200 p-10 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                    />
                  </svg>
                </div>
                <p className="mt-4 text-body-1 font-bold text-neutral-500">
                  Keranjang belanja Anda masih kosong
                </p>
                <p className="mt-1.5 text-body-2 text-neutral-400 max-w-md mx-auto">
                  Jelajahi hasil bumi, kuliner, dan kerajinan langsung dari UMKM desa di halaman Beranda.
                </p>
                <Link
                  to="/beranda"
                  className="mt-6 inline-flex items-center px-6 py-2.5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-2 font-bold transition"
                >
                  Jelajahi Katalog
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* KOLOM KIRI (8 cols): Pilih Semua + Daftar Toko */}
                <div className="xl:col-span-8 space-y-4">
                  {/* Toolbar Pilih Semua */}
                  <div className="bg-white rounded-2xl border border-neutral-200 px-5 py-3.5 flex items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={handleToggleAll}
                        className="w-4 h-4 rounded accent-primary-400 cursor-pointer"
                      />
                      <span className="text-body-2 font-semibold text-neutral-500">
                        Pilih Semua{' '}
                        <span className="text-neutral-400 font-normal">
                          ({selectedItems.length}/{items.length})
                        </span>
                      </span>
                    </label>

                    {selectedItems.length > 0 && (
                      <button
                        type="button"
                        onClick={handleRequestRemoveSelected}
                        className="text-body-3 font-semibold text-neutral-400 hover:text-red-600 transition cursor-pointer"
                      >
                        Hapus Terpilih
                      </button>
                    )}
                  </div>

                  {groupedByStore.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center">
                      <p className="text-body-2 text-neutral-400">
                        Tidak ada produk atau toko yang cocok dengan "{searchKeyword}".
                      </p>
                    </div>
                  ) : (
                    groupedByStore.map((group) => {
                      const storeAllSelected = group.items.every(
                        (item) => item.selected !== false
                      );

                      return (
                        <article
                          key={group.key}
                          className="bg-white rounded-2xl border border-neutral-200 overflow-hidden"
                        >
                          {/* Header Toko */}
                          <div className="px-5 py-3.5 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={storeAllSelected}
                                onChange={() =>
                                  handleToggleStore(group.key, storeAllSelected)
                                }
                                aria-label={`Pilih semua produk dari ${group.umkm_name}`}
                                className="w-4 h-4 rounded accent-primary-400 cursor-pointer shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <svg
                                    className="w-4 h-4 text-tertiary-400 shrink-0"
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
                                      className="font-bold text-body-2 text-primary-500 hover:text-primary-400 transition truncate"
                                    >
                                      {group.umkm_name}
                                    </Link>
                                  ) : (
                                    <span className="font-bold text-body-2 text-primary-500 truncate">
                                      {group.umkm_name}
                                    </span>
                                  )}
                                </div>
                                {group.umkm_location && (
                                  <p className="text-body-3 text-neutral-400 truncate">
                                    {group.umkm_location}
                                  </p>
                                )}
                              </div>
                            </div>

                            {group.umkm_slug && (
                              <Link
                                to={`/toko/${encodeURIComponent(group.umkm_slug)}`}
                                className="text-body-3 font-semibold text-primary-400 hover:text-primary-500 hover:underline shrink-0"
                              >
                                Lihat Toko →
                              </Link>
                            )}
                          </div>

                          {/* Daftar Produk */}
                          <div className="divide-y divide-neutral-200">
                            {group.items.map((item) => {
                              const lineTotal =
                                Number(item.price || 0) * Number(item.quantity || 1);
                              const isSelected = item.selected !== false;

                              return (
                                <div
                                  key={item.id}
                                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                  {/* Kiri: Checkbox + Foto + Detail */}
                                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                    <input
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={() => handleToggleSelect(item.id)}
                                      aria-label={`Pilih ${item.name}`}
                                      className="mt-1 sm:mt-0 w-4 h-4 rounded accent-primary-400 cursor-pointer shrink-0"
                                    />

                                    <Link
                                      to={
                                        item.slug
                                          ? `/produk/${encodeURIComponent(item.slug)}`
                                          : '#'
                                      }
                                      className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0 block"
                                    >
                                      <img
                                        src={item.image || defaultProductImage}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </Link>

                                    <div className="min-w-0">
                                      <Link
                                        to={
                                          item.slug
                                            ? `/produk/${encodeURIComponent(item.slug)}`
                                            : '#'
                                        }
                                        className="font-bold text-body-2 text-neutral-500 hover:text-primary-400 transition line-clamp-2"
                                      >
                                        {item.name}
                                      </Link>

                                      {item.category_name && (
                                        <p className="text-body-3 text-neutral-400 mt-0.5">
                                          {item.category_name}
                                        </p>
                                      )}

                                      <p className="mt-1.5 text-body-3 text-neutral-400">
                                        <span className="font-semibold text-neutral-500">
                                          Rp {Number(item.price || 0).toLocaleString('id-ID')}
                                        </span>{' '}
                                        / {item.unit || 'pcs'}
                                      </p>

                                      {item.stock !== undefined && item.stock !== null && (
                                        <p
                                          className={`mt-1 text-[11px] font-semibold ${
                                            Number(item.stock) <= 0
                                              ? 'text-red-600'
                                              : Number(item.stock) <= 10 || item.quantity >= Number(item.stock)
                                                ? 'text-amber-600'
                                                : 'text-neutral-400'
                                          }`}
                                        >
                                          {Number(item.stock) <= 0
                                            ? 'Stok habis'
                                            : item.quantity >= Number(item.stock)
                                              ? `Maksimal stok tercapai (${item.stock})`
                                              : `Sisa stok: ${item.stock}`}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {/* Kanan: Subtotal + Stepper + Hapus */}
                                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 pl-7 sm:pl-0 shrink-0">
                                    <p className="font-extrabold text-body-2 text-primary-500">
                                      Rp {lineTotal.toLocaleString('id-ID')}
                                    </p>

                                    <div className="flex items-center gap-2">
                                      <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white overflow-hidden">
                                        <button
                                          type="button"
                                          onClick={() => handleQtyChange(item.id, -1)}
                                          aria-label="Kurangi jumlah"
                                          className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-neutral-100 font-bold text-sm transition cursor-pointer"
                                        >
                                          −
                                        </button>
                                        <span className="min-w-[32px] text-center text-body-3 font-bold text-primary-500">
                                          {item.quantity}
                                        </span>
                                        <button
                                          type="button"
                                          disabled={
                                            item.stock !== undefined &&
                                            item.stock !== null &&
                                            item.quantity >= Number(item.stock)
                                          }
                                          onClick={() => handleQtyChange(item.id, 1)}
                                          aria-label="Tambah jumlah"
                                          className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-sm transition cursor-pointer"
                                        >
                                          +
                                        </button>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleRequestRemoveItem(item)}
                                        aria-label="Hapus produk"
                                        title="Hapus dari keranjang"
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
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
                        </article>
                      );
                    })
                  )}
                </div>

                {/* KOLOM KANAN STICKY (4 cols): Ringkasan Belanja */}
                <aside className="xl:col-span-4 xl:sticky xl:top-24 bg-white rounded-2xl border border-neutral-200 p-6">
                  <h2 className="text-body-1 font-bold text-primary-500 pb-4 border-b border-neutral-200">
                    Ringkasan Belanja
                  </h2>

                  <div className="mt-4 space-y-2.5 text-body-2">
                    <div className="flex justify-between gap-2 text-neutral-400">
                      <span>Total Harga ({totalSelectedQty} barang)</span>
                      <span className="font-semibold text-neutral-500">
                        Rp {totalAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-neutral-400">
                      <span>Ongkos Kirim</span>
                      <span className="text-body-3 text-neutral-400">
                        Dihitung di pembayaran
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-neutral-200 flex items-baseline justify-between gap-2">
                    <span className="text-body-2 font-bold text-neutral-500">
                      Total Sementara
                    </span>
                    <span className="text-xl font-extrabold text-primary-500">
                      Rp {totalAmount.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={selectedItems.length === 0}
                    onClick={handleCheckout}
                    className="mt-6 w-full h-11 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-50 text-white font-bold text-body-2 transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    Lanjut ke Pembayaran ({totalSelectedQty})
                  </button>

                  <p className="mt-4 text-body-3 text-neutral-400 leading-relaxed">
                    Pembayaran menggunakan QRIS Rekening Bersama DesaKita. Dana ditahan aman hingga pesanan diterima.
                  </p>
                </aside>
              </div>
            )}
      </section>

      {/* Modal Konfirmasi Hapus Keranjang */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary-500/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi hapus produk"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-[460px] rounded-2xl border border-neutral-200 bg-white shadow-2xl overflow-hidden font-primary"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-1">
              <h3 className="text-body-2 font-bold text-primary-500">
                Hapus produk?
              </h3>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Tutup dialog"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-primary-500 hover:bg-neutral-100 transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="px-6 pt-2 pb-6 text-center">
              <img
                src={hapusKeranjangImg}
                alt="Hapus dari keranjang"
                className="mx-auto h-28 w-28 object-contain select-none"
              />
              <h4 className="mt-2 text-lg font-bold text-primary-500">
                Hapus dari keranjang?
              </h4>
              <p className="mt-1.5 text-body-3 text-neutral-400 leading-relaxed">
                {deleteTarget.mode === 'single' ? (
                  <>
                    <span className="font-semibold text-neutral-500">{deleteTarget.name}</span>{' '}
                    dari{' '}
                    <span className="font-semibold text-neutral-500">{deleteTarget.store}</span>{' '}
                    akan dihapus dari keranjang kamu.
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-neutral-500">
                      {deleteTarget.count} produk terpilih
                    </span>{' '}
                    akan dihapus dari keranjang kamu.
                  </>
                )}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="h-11 rounded-xl border border-neutral-200 bg-white font-bold text-body-2 text-primary-500 hover:bg-neutral-100 transition cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="h-11 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-body-2 text-white transition cursor-pointer"
                >
                  Ya, hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
