import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import SidebarUmkm from '../../components/layout/SidebarUmkm';
import {
  createMyUmkmProduct,
  deleteMyUmkmProduct,
  getMyUmkmProducts,
  updateMyUmkmProduct,
  uploadImageFile,
} from '../../services/api';

function formatRupiah(value) {
  return `Rp ${Math.round(Number(value) || 0).toLocaleString('id-ID')}`;
}

const EMPTY_FORM = {
  name: '',
  sku: '',
  category_id: '',
  price: '',
  unit: 'pcs',
  stock: '20',
  description: '',
  image: '',
  availability: 'available',
};

export default function KelolaProdukUmkm() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noStore, setNoStore] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    setNoStore(false);
    try {
      const res = await getMyUmkmProducts();
      setStore(res.store || null);
      setProducts(res.products || []);
      setCategories(res.categories || []);
    } catch (err) {
      if (err.status === 404 || String(err.message || '').toLowerCase().includes('belum terdaftar')) {
        setNoStore(true);
      } else {
        setError(err.message || 'Gagal memuat daftar produk.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchQuery =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category_name?.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'available' && p.availability === 'available') ||
        (statusFilter === 'unavailable' && p.availability !== 'available') ||
        (statusFilter === 'low_stock' && Number(p.stock || 0) <= 10);
      return matchQuery && matchStatus;
    });
  }, [products, search, statusFilter]);

  const summary = useMemo(() => {
    const active = products.filter((p) => p.availability === 'available').length;
    const lowStock = products.filter((p) => Number(p.stock || 0) <= 10).length;
    const totalSold = products.reduce((s, p) => s + Number(p.sold || 0), 0);
    return { total: products.length, active, lowStock, totalSold };
  }, [products]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormError('');
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setFormError('');
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      category_id: String(product.category_id || categories[0]?.id || ''),
      price: String(Math.round(product.price || 0)),
      unit: product.unit || 'pcs',
      stock: String(product.stock ?? 0),
      description: product.description || '',
      image: product.image || '',
      availability: product.availability || 'available',
    });
    setModalOpen(true);
  };

  const handleUploadProductImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Ukuran gambar maksimal 5MB.');
      return;
    }
    setUploadingImage(true);
    try {
      const res = await uploadImageFile(file, 'products');
      setForm((f) => ({ ...f, image: res.url }));
      showToast('Foto produk berhasil diunggah ke Cloudinary.');
    } catch (err) {
      setFormError(err.message || 'Gagal mengunggah foto produk.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim()) {
      setFormError('Nama produk wajib diisi.');
      return;
    }
    if (!form.category_id) {
      setFormError('Pilih kategori produk terlebih dahulu.');
      return;
    }
    if (!Number(form.price) || Number(form.price) <= 0) {
      setFormError('Harga produk harus lebih dari Rp 0.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        category_id: Number(form.category_id),
        price: Number(form.price),
        unit: form.unit.trim() || 'pcs',
        stock: Math.max(0, parseInt(form.stock, 10) || 0),
        description: form.description.trim(),
        image: form.image.trim(),
        availability: form.availability,
      };

      if (editingId) {
        await updateMyUmkmProduct(editingId, payload);
        showToast('Perubahan produk berhasil disimpan.');
      } else {
        await createMyUmkmProduct(payload);
        showToast('Produk baru berhasil ditambahkan ke katalog.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan produk.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (product) => {
    const nextAvail = product.availability === 'available' ? 'unavailable' : 'available';
    try {
      await updateMyUmkmProduct(product.id, { availability: nextAvail });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, availability: nextAvail } : p))
      );
      showToast(
        nextAvail === 'available'
          ? `${product.name} kembali aktif di katalog.`
          : `${product.name} dinonaktifkan sementara.`
      );
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status produk.');
    }
  };

  const handleDelete = async (product) => {
    setDeletingId(product.id);
    try {
      const res = await deleteMyUmkmProduct(product.id);
      showToast(res.message || 'Produk berhasil dihapus.');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus produk.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-primary text-slate-700">
      <Navbar />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#082567] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="mx-auto flex max-w-[1380px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:gap-7 lg:px-8">
        <SidebarUmkm activeId="kelola-produk" />

        <main className="min-w-0 flex-1 space-y-6">
          {loading ? (
            <div className="space-y-4">
              <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
          ) : noStore ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h1 className="text-[20px] font-bold text-[#082567]">Toko Belum Terdaftar</h1>
              <p className="mt-2 text-[14px] text-slate-500">
                Buka toko UMKM terlebih dahulu untuk mulai menambahkan dan mengelola produk.
              </p>
              <Link
                to="/buka-toko"
                className="mt-5 inline-flex rounded-xl bg-[#082567] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D358C]"
              >
                Buka Toko Sekarang
              </Link>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-[14px] text-red-700">
              {error}
            </div>
          ) : (
            <>
              <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <h1 className="text-[20px] font-bold text-[#082567]">Kelola Produk</h1>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    Katalog produk aktif milik <span className="font-semibold text-slate-700">{store?.name}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#082567] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0D358C] cursor-pointer"
                >
                  <span>+ Tambah Produk</span>
                </button>
              </header>

              {/* Ringkasan Produk */}
              <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                  <p className="text-[12px] text-slate-500">Total Produk</p>
                  <p className="mt-1.5 text-[22px] font-bold text-[#082567] tabular-nums">{summary.total}</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                  <p className="text-[12px] text-slate-500">Produk Aktif</p>
                  <p className="mt-1.5 text-[22px] font-bold text-emerald-700 tabular-nums">{summary.active}</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                  <p className="text-[12px] text-slate-500">Stok Menipis (≤10)</p>
                  <p className="mt-1.5 text-[22px] font-bold text-amber-600 tabular-nums">{summary.lowStock}</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                  <p className="text-[12px] text-slate-500">Total Terjual</p>
                  <p className="mt-1.5 text-[22px] font-bold text-[#2563EB] tabular-nums">{summary.totalSold}</p>
                </div>
              </section>

              {/* Filter & Tabel Produk */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama produk, SKU, atau kategori..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] text-slate-800 focus:border-[#2563EB] focus:outline-none sm:max-w-xs"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: 'Semua' },
                      { id: 'available', label: 'Aktif' },
                      { id: 'unavailable', label: 'Nonaktif' },
                      { id: 'low_stock', label: 'Stok Menipis' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                          statusFilter === f.id
                            ? 'bg-[#082567] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-[14px] font-medium text-slate-600">
                      Belum ada produk yang sesuai filter.
                    </p>
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="mt-3 rounded-xl bg-blue-50 px-4 py-2 text-[13px] font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                    >
                      + Tambah Produk Pertama
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-[12px] text-slate-400">
                          <th className="pb-3 font-medium">Produk</th>
                          <th className="pb-3 font-medium">Kategori</th>
                          <th className="pb-3 font-medium text-right">Harga</th>
                          <th className="pb-3 font-medium text-right">Stok</th>
                          <th className="pb-3 font-medium text-right">Terjual</th>
                          <th className="pb-3 font-medium text-center">Status</th>
                          <th className="pb-3 font-medium text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/60">
                            <td className="py-3.5 pr-4">
                              <div className="flex items-center gap-3">
                                {p.image ? (
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-cover"
                                  />
                                ) : (
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-400">
                                    IMG
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-800">{p.name}</p>
                                  <p className="text-[11px] text-slate-400">
                                    {p.sku || `PRD-${p.id}`} • per {p.unit}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 text-slate-600">{p.category_name}</td>
                            <td className="py-3.5 text-right font-semibold text-[#082567] tabular-nums">
                              {formatRupiah(p.price)}
                            </td>
                            <td className="py-3.5 text-right tabular-nums">
                              <span
                                className={`font-semibold ${
                                  Number(p.stock) <= 10 ? 'text-amber-600' : 'text-slate-700'
                                }`}
                              >
                                {p.stock}
                              </span>
                            </td>
                            <td className="py-3.5 text-right text-slate-600 tabular-nums">
                              {p.sold || 0}
                            </td>
                            <td className="py-3.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleAvailability(p)}
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                                  p.availability === 'available'
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                              >
                                {p.availability === 'available' ? 'Aktif' : 'Nonaktif'}
                              </button>
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(p)}
                                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-[12px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={deletingId === p.id}
                                  onClick={() => handleDelete(p)}
                                  className="rounded-lg border border-red-200 px-2.5 py-1 text-[12px] font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                                >
                                  {deletingId === p.id ? '...' : 'Hapus'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-[1px]">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#082567]">
                {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-[14px] text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700">
                {formError}
              </div>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-slate-600">Nama Produk</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Contoh: Beras Organik 5kg"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">Kategori</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">SKU (Opsional)</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="TTS-001"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">Harga (Rp)</label>
                  <input
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="50000"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">Stok</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600">Satuan</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                    placeholder="kg / pcs"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-slate-600">Foto Produk</label>
                <div className="mt-1.5 flex items-center gap-3">
                  {form.image ? (
                    <img
                      src={form.image}
                      alt="Preview produk"
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[11px] font-semibold text-slate-400">
                      Foto
                    </div>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[12px] font-semibold text-[#082567] transition-colors hover:bg-slate-100">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleUploadProductImage}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                      <span>{uploadingImage ? 'Mengunggah ke Cloudinary...' : 'Upload Foto (JPG/PNG/WebP)'}</span>
                    </label>
                    <input
                      type="url"
                      value={form.image}
                      onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                      placeholder="Atau tempel URL gambar..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-[12px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-slate-600">Deskripsi</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Jelaskan keunggulan dan detail produk..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-[#082567] py-2.5 text-[13px] font-semibold text-white hover:bg-[#0D358C] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Produk'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
