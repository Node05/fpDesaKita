import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import SidebarUmkm from '../../components/layout/SidebarUmkm';
import { getSellerDashboard, updateMyUmkmStore, uploadImageFile } from '../../services/api';

export default function KelolaToko() {
  const [loading, setLoading] = useState(true);
  const [noStore, setNoStore] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    village: '',
    district: '',
    whatsapp: '',
    logo_path: '',
    is_open: true,
    pickup_schedule: '15:30 WIB',
    bank_name: '',
    bank_account_number: '',
    bank_account_holder: '',
  });
  const [storeSlug, setStoreSlug] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadStore = useCallback(async () => {
    setLoading(true);
    setError('');
    setNoStore(false);
    try {
      const res = await getSellerDashboard('7d');
      const s = res.store;
      if (!s) {
        setNoStore(true);
        return;
      }
      setStoreSlug(s.slug || '');
      setForm({
        name: s.name || '',
        description: s.description || '',
        address: s.address || '',
        village: s.village || '',
        district: s.district || '',
        whatsapp: s.whatsapp || '',
        logo_path: s.logo_path || '',
        is_open: s.is_open !== false,
        pickup_schedule: s.pickup_schedule || '15:30 WIB',
        bank_name: s.bank_name || '',
        bank_account_number: s.bank_account_number || '',
        bank_account_holder: s.bank_account_holder || '',
      });
    } catch (err) {
      if (err.status === 404 || String(err.message || '').toLowerCase().includes('belum terdaftar')) {
        setNoStore(true);
      } else {
        setError(err.message || 'Gagal memuat profil toko.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStore();
  }, [loadStore]);

  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Ukuran logo maksimal 5MB.');
      return;
    }
    setUploadingLogo(true);
    try {
      const res = await uploadImageFile(file, 'stores');
      setForm((f) => ({ ...f, logo_path: res.url }));
      showToast('Logo toko berhasil diunggah! Klik Simpan Perubahan.');
    } catch (err) {
      showToast(err.message || 'Gagal mengunggah logo toko.');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Nama toko wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      await updateMyUmkmStore({
        name: form.name.trim(),
        description: form.description.trim(),
        address: form.address.trim(),
        village: form.village.trim(),
        district: form.district.trim(),
        whatsapp: form.whatsapp.trim(),
        logo_path: form.logo_path.trim(),
        is_open: form.is_open,
        pickup_schedule: form.pickup_schedule.trim(),
        bank_name: form.bank_name.trim(),
        bank_account_number: form.bank_account_number.trim(),
        bank_account_holder: form.bank_account_holder.trim(),
      });
      showToast('Profil toko berhasil disimpan ke database.');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan perubahan toko.');
    } finally {
      setSaving(false);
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
        <SidebarUmkm activeId="kelola-toko" />

        <main className="min-w-0 flex-1 space-y-6">
          {loading ? (
            <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ) : noStore ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h1 className="text-[20px] font-bold text-[#082567]">Toko Belum Terdaftar</h1>
              <p className="mt-2 text-[14px] text-slate-500">
                Daftarkan toko UMKM Anda terlebih dahulu untuk mengelola profil toko.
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
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <h1 className="text-[20px] font-bold text-[#082567]">Kelola Toko</h1>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    Perbarui logo, identitas publik, kontak WhatsApp, dan alamat etalase toko Anda.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  {storeSlug && (
                    <Link
                      to={`/toko/${storeSlug}`}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Lihat Etalase
                    </Link>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#082567] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0D358C] disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </header>

              {/* Informasi Utama */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <h2 className="text-[15px] font-bold text-[#082567]">Identitas &amp; Alamat Toko</h2>
                  <label className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_open}
                      onChange={(e) => setForm((f) => ({ ...f, is_open: e.target.checked }))}
                      className="h-4 w-4 rounded border-slate-300 text-[#082567]"
                    />
                    <span>Toko sedang buka</span>
                  </label>
                </div>

                <div className="mb-5 flex items-center gap-4">
                  {form.logo_path ? (
                    <img
                      src={form.logo_path}
                      alt="Logo toko"
                      className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-[12px] font-semibold text-slate-400">
                      Logo
                    </div>
                  )}
                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[12px] font-semibold text-[#082567] transition-colors hover:bg-slate-100">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleUploadLogo}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                      <span>{uploadingLogo ? 'Mengunggah...' : 'Upload Logo Toko'}</span>
                    </label>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Disimpan permanen via Cloudinary (JPG/PNG/WebP, maks. 5MB)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">Nama Toko</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">WhatsApp Toko</label>
                    <input
                      type="text"
                      value={form.whatsapp}
                      onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                      placeholder="0812..."
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">Desa / Kelurahan</label>
                    <input
                      type="text"
                      value={form.village}
                      onChange={(e) => setForm((f) => ({ ...f, village: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">Kecamatan</label>
                    <input
                      type="text"
                      value={form.district}
                      onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[12px] font-semibold text-slate-600">Alamat Lengkap</label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[12px] font-semibold text-slate-600">Deskripsi Toko</label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Tautan cepat ke Pengaturan Toko */}
              <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <p className="text-[14px] font-semibold text-slate-800">
                    Operasional, Jadwal Pick-up &amp; Rekening Pencairan
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-500">
                    Atur status buka/tutup toko, jam jemput kurir BUMDes, dan rekening bank escrow di menu Pengaturan Toko.
                  </p>
                </div>
                <Link
                  to="/pengaturan-toko"
                  className="w-fit shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-[13px] font-semibold text-[#082567] transition-colors hover:bg-slate-100"
                >
                  Buka Pengaturan Toko →
                </Link>
              </section>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
