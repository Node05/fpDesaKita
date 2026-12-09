import React, { useMemo, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import SidebarUmkm from '../../components/layout/SidebarUmkm';

const INITIAL_PRODUCTS = [
  {
    id: 'prd-1',
    name: 'Nasi Gurih Original',
    sku: 'BP0-05',
    category: 'Beras Organik',
    price: 12000,
    hpp: 64000,
    unit: 'porsi',
    stock: 45,
    isActive: true,
    sold: 240,
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'prd-2',
    name: 'Nasi Gurih Usus',
    sku: 'MHL-50',
    category: 'Madu & Herbal',
    price: 15000,
    hpp: 105000,
    unit: 'porsi',
    stock: 18,
    isActive: true,
    sold: 95,
    image:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'prd-3',
    name: 'Gula Aren Cetak Asli 1kg',
    sku: 'GAC-01',
    category: 'Madu & Herbal',
    price: 26000,
    hpp: 20000,
    unit: 'kg',
    stock: 0,
    isActive: false,
    sold: 88,
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'prd-4',
    name: 'Sambal Terasi Rumahan 200gr',
    sku: 'STR-12',
    category: 'Makanan/Minuman',
    price: 22000,
    hpp: 14000,
    unit: 'botol',
    stock: 32,
    isActive: true,
    sold: 142,
    image:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'prd-5',
    name: 'Kopi Robusta Lereng Desa 250gr',
    sku: 'KRL-08',
    category: 'Beras Organik',
    price: 45000,
    hpp: 30000,
    unit: 'pack',
    stock: 4,
    isActive: true,
    sold: 118,
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'prd-6',
    name: 'Keripik Tempe Gurih 500gr',
    sku: 'KTG-19',
    category: 'Makanan/Minuman',
    price: 18000,
    hpp: 11500,
    unit: 'bungkus',
    stock: 27,
    isActive: true,
    sold: 152,
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80',
  },
];

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: 'Makanan/Minuman',
  price: '',
  hpp: '',
  unit: 'porsi',
  stock: '',
  isActive: true,
};

function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

export default function KelolaProdukUmkm() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori');
  const [statusTab, setStatusTab] = useState('semua');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const totalSku = products.length;
  const activeCount = products.filter((p) => p.isActive && p.stock > 0).length;
  const needActionCount = products.filter((p) => p.stock <= 5).length;
  const totalSoldUnits = products.reduce((acc, p) => acc + (p.sold || 0), 0);

  const tabCounts = useMemo(() => {
    const active = products.filter((p) => p.isActive && p.stock > 0).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    const archived = products.filter((p) => !p.isActive && p.stock > 0).length;
    return {
      all: products.length,
      active,
      outOfStock,
      archived,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    return products.filter((item) => {
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const matchCategory =
        categoryFilter === 'Semua Kategori' || item.category === categoryFilter;

      if (statusTab === 'aktif') return matchSearch && matchCategory && item.isActive && item.stock > 0;
      if (statusTab === 'habis') return matchSearch && matchCategory && item.stock === 0;
      if (statusTab === 'diarsipkan') return matchSearch && matchCategory && !item.isActive && item.stock > 0;

      return matchSearch && matchCategory;
    });
  }, [products, search, categoryFilter, statusTab]);

  const pageSize = 3;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleToggleStatus = (id) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextActive = !item.isActive;
        setNotice(
          `Status "${item.name}" diubah menjadi ${nextActive ? 'Aktif' : 'Nonaktif'}.`
        );
        return { ...item, isActive: nextActive };
      })
    );
  };

  const handleQuickRestock = (id, addedQty = 15) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStock = (item.stock || 0) + addedQty;
        setNotice(
          `Stok "${item.name}" ditambah +${addedQty} ${item.unit} (total ${nextStock}).`
        );
        return {
          ...item,
          stock: nextStock,
          isActive: true,
        };
      })
    );
  };

  const handleDeleteProduct = (id, name) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    setNotice(`Produk "${name}" dihapus dari daftar.`);
  };

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      hpp: String(product.hpp),
      unit: product.unit,
      stock: String(product.stock),
      isActive: product.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const parsedPrice = Number(formData.price) || 0;
    const parsedHpp = Number(formData.hpp) || 0;
    const parsedStock = Math.max(0, Number(formData.stock) || 0);

    if (editingId) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formData.name.trim(),
                sku: formData.sku.trim() || item.sku,
                category: formData.category,
                price: parsedPrice,
                hpp: parsedHpp,
                unit: formData.unit.trim() || 'pcs',
                stock: parsedStock,
                isActive: parsedStock === 0 ? false : formData.isActive,
              }
            : item
        )
      );
      setNotice(`Produk "${formData.name.trim()}" berhasil diperbarui.`);
    } else {
      const newProduct = {
        id: `prd-${Date.now()}`,
        name: formData.name.trim(),
        sku: formData.sku.trim() || `SKU-${Math.floor(100 + Math.random() * 900)}`,
        category: formData.category,
        price: parsedPrice,
        hpp: parsedHpp,
        unit: formData.unit.trim() || 'pcs',
        stock: parsedStock,
        isActive: parsedStock > 0 && formData.isActive,
        sold: 0,
        image: INITIAL_PRODUCTS[0].image,
      };
      setProducts((prev) => [newProduct, ...prev]);
      setNotice(`Produk baru "${newProduct.name}" berhasil ditambahkan.`);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  };

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500">
      <Navbar />

      <div className="mx-auto flex max-w-[1360px] flex-col gap-7 px-4 py-7 sm:px-6 lg:flex-row lg:items-start lg:gap-8 lg:px-8">
        <div className="w-full shrink-0 lg:w-[250px]">
          <SidebarUmkm activeId="kelola-produk" />
        </div>

        <main className="min-w-0 flex-1">
          <div className="flex flex-col gap-6">
            {/* Header Halaman */}
            <header className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-[24px] font-bold tracking-tight text-primary-500 sm:text-[28px]">
                  Kelola Produk UMKM Desa
                </h1>
                <p className="mt-0.5 text-body-2 text-neutral-400">
                  Atur stok, harga jual, dan status tayang produk toko Anda di DesaKita.
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg bg-primary-400 px-4 py-2 text-body-3 font-semibold text-white transition-colors hover:bg-primary-500 cursor-pointer"
              >
                <span>+ Tambah Produk</span>
              </button>
            </header>

            {notice && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-100/70 px-4 py-2.5 text-body-3 font-medium text-primary-500">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice('')}
                  className="text-neutral-400 hover:text-primary-500 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* 4 Ringkasan Produk */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <p className="text-body-3 text-neutral-400">Total Produk</p>
                <p className="mt-2 text-[20px] font-bold tracking-tight text-primary-500 tabular-nums">
                  {totalSku} SKU
                </p>
                <p className="mt-1.5 text-body-3 text-neutral-400">
                  Terdaftar di etalase
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <p className="text-body-3 text-neutral-400">Produk Aktif</p>
                <p className="mt-2 text-[20px] font-bold tracking-tight text-primary-500 tabular-nums">
                  {activeCount} produk
                </p>
                <p className="mt-1.5 text-body-3 text-tertiary-400">
                  Siap dibeli pembeli
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <p className="text-body-3 text-neutral-400">Stok Menipis / Habis</p>
                <p className="mt-2 text-[20px] font-bold tracking-tight text-primary-500 tabular-nums">
                  {needActionCount} produk
                </p>
                <p className="mt-1.5 text-body-3 text-neutral-400">
                  Perlu cek restok
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-5">
                <p className="text-body-3 text-neutral-400">Total Terjual</p>
                <p className="mt-2 text-[20px] font-bold tracking-tight text-primary-500 tabular-nums">
                  {totalSoldUnits} unit
                </p>
                <p className="mt-1.5 text-body-3 text-neutral-400">
                  Akumulasi penjualan
                </p>
              </div>
            </section>

            {/* Filter & Tab Status */}
            <section className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari nama produk atau kode SKU..."
                  className="h-10 flex-1 rounded-lg border border-neutral-200 bg-white px-3.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                />

                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 rounded-lg border border-neutral-200 bg-white px-3.5 text-body-3 font-semibold text-neutral-500 outline-none focus:border-primary-300 cursor-pointer"
                >
                  <option value="Semua Kategori">Semua Kategori</option>
                  <option value="Beras Organik">Beras Organik</option>
                  <option value="Madu & Herbal">Madu &amp; Herbal</option>
                  <option value="Makanan/Minuman">Makanan/Minuman</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'semua', label: `Semua (${tabCounts.all})` },
                  { id: 'aktif', label: `Aktif (${tabCounts.active})` },
                  { id: 'habis', label: `Habis (${tabCounts.outOfStock})` },
                  { id: 'diarsipkan', label: `Nonaktif (${tabCounts.archived})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusTab(tab.id);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-body-3 font-semibold transition-colors cursor-pointer ${
                      statusTab === tab.id
                        ? 'bg-primary-400 text-white'
                        : 'border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Daftar Produk */}
            <section className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-neutral-200 pb-3.5">
                <h2 className="text-body-1 font-bold text-primary-500">
                  Daftar Produk
                </h2>
                <span className="text-body-3 text-neutral-400">
                  {filteredProducts.length} produk ditemukan
                </span>
              </div>

              {paginatedProducts.length === 0 ? (
                <div className="py-10 text-center text-body-2 text-neutral-400">
                  Tidak ada produk yang sesuai dengan filter.
                </div>
              ) : (
                <div className="divide-y divide-neutral-200">
                  {paginatedProducts.map((product) => {
                    const isZeroStock = product.stock === 0;
                    const isLowStock = product.stock > 0 && product.stock <= 5;

                    return (
                      <div
                        key={product.id}
                        className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center"
                      >
                        <div className="flex min-w-0 items-start gap-3.5">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-neutral-200 object-cover"
                          />
                          <div className="min-w-0 space-y-1">
                            <p className="text-body-2 font-bold text-primary-500">
                              {product.name}
                            </p>
                            <p className="text-body-3 text-neutral-400">
                              SKU: {product.sku} • {product.category} • Terjual {product.sold} {product.unit}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-body-3">
                              <span className="font-bold text-neutral-500 tabular-nums">
                                {formatRupiah(product.price)}
                              </span>
                              <span className="text-neutral-400">•</span>
                              <span
                                className={
                                  isZeroStock
                                    ? 'font-semibold text-primary-400'
                                    : isLowStock
                                    ? 'font-semibold text-neutral-500'
                                    : 'font-semibold text-tertiary-400'
                                }
                              >
                                Stok: {product.stock} {product.unit}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 md:justify-end">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(product.id)}
                            className={`rounded-lg px-3 py-1.5 text-body-3 font-semibold transition-colors cursor-pointer ${
                              product.isActive
                                ? 'bg-tertiary-100/35 text-tertiary-400'
                                : 'border border-neutral-200 bg-white text-neutral-400 hover:bg-neutral-100/60'
                            }`}
                          >
                            {product.isActive ? 'Aktif' : 'Nonaktif'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickRestock(product.id, 10)}
                            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100/60 cursor-pointer"
                          >
                            +10 Stok
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(product)}
                            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-body-3 font-semibold text-neutral-500 transition-colors hover:bg-neutral-100/60 cursor-pointer"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-body-3 font-semibold text-neutral-400 transition-colors hover:text-primary-500 cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-neutral-200 pt-4 text-body-3 sm:flex-row">
                <span className="text-neutral-400">
                  Menampilkan{' '}
                  {filteredProducts.length === 0
                    ? 0
                    : (safePage - 1) * pageSize + 1}
                  {' - '}
                  {Math.min(safePage * pageSize, filteredProducts.length)} dari{' '}
                  {filteredProducts.length} produk
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-1 font-semibold text-neutral-500 disabled:opacity-40 cursor-pointer"
                  >
                    Sebelumnya
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPage(num)}
                        className={`h-8 w-8 rounded-lg text-body-3 font-semibold cursor-pointer ${
                          safePage === num
                            ? 'bg-primary-400 text-white'
                            : 'border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100/60'
                        }`}
                      >
                        {num}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-1 font-semibold text-neutral-500 disabled:opacity-40 cursor-pointer"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
              <h2 className="text-body-1 font-bold text-primary-500">
                {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg px-2 py-1 text-body-3 font-semibold text-neutral-400 hover:text-primary-500 cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-body-2">
              <div>
                <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Contoh: Beras Merah Organik 5kg"
                  className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                    Kode SKU
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sku: e.target.value }))
                    }
                    placeholder="Contoh: BMO-05"
                    className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                    Kategori
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                  >
                    <option value="Beras Organik">Beras Organik</option>
                    <option value="Madu & Herbal">Madu &amp; Herbal</option>
                    <option value="Makanan/Minuman">Makanan/Minuman</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                    Harga Jual (Rp) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="75000"
                    className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                    HPP / Modal (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.hpp}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, hpp: e.target.value }))
                    }
                    placeholder="55000"
                    className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                    Stok Tersedia
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, stock: e.target.value }))
                    }
                    placeholder="20"
                    className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-body-3 font-semibold text-neutral-500">
                    Satuan
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, unit: e.target.value }))
                    }
                    placeholder="porsi / kg / botol"
                    className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 text-body-3 text-neutral-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      isActive: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded accent-primary-400"
                />
                <span>Tampilkan produk sebagai Aktif</span>
              </label>

              <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-body-3 font-semibold text-neutral-500 hover:bg-neutral-100/60 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary-400 px-4 py-2 text-body-3 font-semibold text-white hover:bg-primary-500 cursor-pointer"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}