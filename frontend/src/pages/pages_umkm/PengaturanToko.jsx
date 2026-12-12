import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import SidebarUmkm from '../../components/layout/SidebarUmkm';
import { getSellerDashboard, updateMyUmkmStore } from '../../services/api';

export default function PengaturanToko() {
  const [loading, setLoading] = useState(true);
  const [noStore, setNoStore] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const [storeName, setStoreName] = useState('');
  const [form, setForm] = useState({
    is_open: true,
    pickup_schedule: '15:30 WIB',
    bank_name: '',
    bank_account_number: '',
    bank_account_holder: '',
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadSettings = useCallback(async () => {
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
      setStoreName(s.name || '');
      setForm({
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
        setError(err.message || 'Gagal memuat pengaturan toko.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMyUmkmStore({
        is_open: form.is_open,
        pickup_schedule: form.pickup_schedule.trim() || '15:30 WIB',
        bank_name: form.bank_name.trim(),
        bank_account_number: form.bank_account_number.trim(),
        bank_account_holder: form.bank_account_holder.trim(),
      });
      showToast('Pengaturan operasional & rekening toko berhasil disimpan.');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan pengaturan toko.');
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
        <SidebarUmkm activeId="pengaturan-toko" />

        <main className="min-w-0 flex-1 space-y-6">
          {loading ? (
            <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ) : noStore ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h1 className="text-[20px] font-bold text-[#082567]">Toko Belum Terdaftar</h1>
              <p className="mt-2 text-[14px] text-slate-500">
                Buka toko UMKM terlebih dahulu untuk mengatur operasional dan rekening pencairan.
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
                  <h1 className="text-[20px] font-bold text-[#082567]">Pengaturan Toko</h1>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    Kelola status operasional, jadwal penjemputan kurir, dan rekening pencairan escrow{' '}
                    <span className="font-semibold text-slate-700">{storeName}</span>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-fit rounded-xl bg-[#082567] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0D358C] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </header>

              {/* Operasional Toko */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
                <h2 className="mb-4 border-b border-slate-100 pb-3.5 text-[15px] font-bold text-[#082567]">
                  Operasional &amp; Penjemputan Kurir
                </h2>

                <div className="space-y-5">
                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[14px] font-semibold text-slate-800">
                        Status Operasional Toko
                      </p>
                      <p className="mt-0.5 text-[12px] text-slate-500">
                        Nonaktifkan sementara jika toko sedang libur atau kehabisan bahan panen.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, is_open: !f.is_open }))}
                      className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                        form.is_open
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          form.is_open ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {form.is_open ? 'Toko Buka' : 'Toko Tutup Sementara'}
                    </button>
                  </div>

                  <div className="max-w-md">
                    <label className="block text-[12px] font-semibold text-slate-600">
                      Jadwal Pick-up Kurir BUMDes
                    </label>
                    <input
                      type="text"
                      value={form.pickup_schedule}
                      onChange={(e) => setForm((f) => ({ ...f, pickup_schedule: e.target.value }))}
                      placeholder="15:30 WIB"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Ditampilkan sebagai pengingat jadwal pengemasan di Dashboard UMKM.
                    </p>
                  </div>
                </div>
              </section>

              {/* Rekening Pencairan Escrow */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
                <h2 className="mb-4 border-b border-slate-100 pb-3.5 text-[15px] font-bold text-[#082567]">
                  Rekening Pencairan Saldo Escrow
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">Nama Bank</label>
                    <input
                      type="text"
                      value={form.bank_name}
                      onChange={(e) => setForm((f) => ({ ...f, bank_name: e.target.value }))}
                      placeholder="Bank BRI / Mandiri / BCA"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">Nomor Rekening</label>
                    <input
                      type="text"
                      value={form.bank_account_number}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, bank_account_number: e.target.value }))
                      }
                      placeholder="1234-01-009876-53-1"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600">
                      Atas Nama Rekening
                    </label>
                    <input
                      type="text"
                      value={form.bank_account_holder}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, bank_account_holder: e.target.value }))
                      }
                      placeholder="Nama pemilik rekening"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Tautan ke Pengaturan Akun Pribadi */}
              <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <p className="text-[14px] font-semibold text-slate-800">
                    Ingin ubah kata sandi atau pengaturan akun pribadi?
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-500">
                    Pengaturan profil pengguna, kata sandi, notifikasi, dan penghapusan akun berada di Pengaturan Umum.
                  </p>
                </div>
                <Link
                  to="/pengaturan"
                  className="w-fit shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-[13px] font-semibold text-[#082567] transition-colors hover:bg-slate-100"
                >
                  Buka Pengaturan Umum →
                </Link>
              </section>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
