import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

const Icons = {
  ArrowLeft: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  ShieldCheck: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  User: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  MapPin: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Plus: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  ),
  Edit: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Lock: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Bell: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Check: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Save: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  ),
};

const INITIAL_FORM = {
  fullName: 'Bambang Sugianto',
  nickname: 'Pak Bambang',
  whatsapp: '812-3456-7890',
  email: 'bambang.tani@desakita.id',
  gender: 'Laki-laki',
  twoFactor: true,
  priceUpdateNotif: true,
  orderAlertNotif: true,
  agendaNotif: false,
};

const ADDRESSES = [
  {
    id: 'addr-1',
    title: 'Rumah Pribadi',
    badges: [
      { label: 'Utama', style: 'bg-primary-400 text-white' },
      { label: 'Penerima', style: 'bg-neutral-200 text-neutral-500' },
    ],
    recipient: 'Bambang Sugianto (0812-3456-7890)',
    street: 'Dusun Krajan RT 02 / RW 04, Desa Sukamaju, Kec. Ciawi, Kab. Bogor, Jawa Barat 16720',
    landmark: 'Patokan: Pagar hijau depan Balai Posyandu Mawar',
  },
  {
    id: 'addr-2',
    title: 'Gudang Panen & Bengkel UMKM',
    badges: [
      { label: 'Penjemputan Pickup', style: 'bg-tertiary-100/40 text-tertiary-400' },
    ],
    recipient: 'Kelompok Tani Makmur (0813-9876-5432)',
    street: 'Jalan Raya Desa Sukamaju Km. 3 (Sentra Penggilingan Beras BUMDes), Kab. Bogor, Jawa Barat 16720',
    landmark: 'Akses truk engkel muat gabah dan kendaraan ekspedisi',
  },
];

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-primary-400' : 'bg-neutral-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function PengaturanProfil() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [savedNotice, setSavedNotice] = useState('');

  const handleFieldChange = (key, value) => {
    setSavedNotice('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSavedNotice('Perubahan profil berhasil disimpan.');
  };

  const handleCancel = () => {
    setForm(INITIAL_FORM);
    setSavedNotice('Perubahan dibatalkan.');
  };

  return (
    <div className="min-h-screen bg-neutral-100 font-primary text-neutral-500">

      <form
        onSubmit={handleSave}
        className="mx-auto max-w-[1160px] px-5 py-7 sm:px-8"
      >
        <div className="flex flex-col gap-6">
          {/* TOMBOL KEMBALI */}
          <div>
            <Link to="/profil">
              <Button
                variant="outline"
                className="text-body-2! inline-flex items-center gap-2"
              >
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
                    d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                  />
                </svg>
                <span>Kembali</span>
              </Button>
            </Link>
          </div>

          {/* HEADER JUDUL & STATUS IDENTITAS */}
          <header className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-[28px] font-bold tracking-tight text-primary-500 sm:text-[32px]">
                Pengaturan Profil
              </h1>
              <p className="mt-1 text-body-2 text-neutral-400">
                Kelola identitas KTP terverifikasi, alamat pengiriman panen, dan keamanan akun DesaKita.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tertiary-100/35 text-tertiary-400">
                <Icons.ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Status Identitas
                </p>
                <p className="text-body-2 font-bold text-tertiary-400">
                  Terverifikasi Dukcapil
                </p>
              </div>
            </div>
          </header>

          {/* GRID 2 KOLOM */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* KOLOM KIRI (7 KOLOM) */}
            <div className="flex flex-col gap-6 lg:col-span-7">
              {/* KARTU: INFORMASI PRIBADI */}
              <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                <div className="mb-5 flex items-center gap-3 border-b border-neutral-200 pb-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                    <Icons.User className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Informasi Pribadi
                    </h2>
                    <p className="text-body-3 text-neutral-400">
                      Sesuai data resmi untuk transaksi BUMDes &amp; perbankan
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  {/* FOTO PROFIL */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/70 p-3.5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
                        alt="Bambang Sugianto"
                        className="h-14 w-14 shrink-0 rounded-full border border-neutral-200 object-cover"
                      />
                      <div>
                        <p className="text-body-2 font-semibold text-primary-500">
                          Foto Profil Publik
                        </p>
                        <p className="text-body-3 text-neutral-400">
                          JPG atau PNG maksimal 2MB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                    >
                      Ganti
                    </button>
                  </div>

                  {/* NAMA LENGKAP & NAMA PANGGILAN */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-body-3 font-semibold text-neutral-500">
                        Nama Lengkap (sesuai KTP)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) =>
                            handleFieldChange('fullName', e.target.value)
                          }
                          className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-3.5 pr-9 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                        />
                        <span
                          title="Terverifikasi"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary-400"
                        >
                          <Icons.Check className="h-4 w-4" />
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-body-3 font-semibold text-neutral-500">
                        Nama Panggilan / Toko
                      </label>
                      <input
                        type="text"
                        value={form.nickname}
                        onChange={(e) =>
                          handleFieldChange('nickname', e.target.value)
                        }
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                      />
                    </div>
                  </div>

                  {/* WHATSAPP & EMAIL */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-body-3 font-semibold text-neutral-500">
                        Nomor WhatsApp Aktif
                      </label>
                      <div className="flex overflow-hidden rounded-lg border border-neutral-200 bg-white focus-within:border-primary-300">
                        <span className="flex items-center border-r border-neutral-200 bg-neutral-100 px-3 text-body-3 font-bold text-neutral-400">
                          +62
                        </span>
                        <input
                          type="text"
                          value={form.whatsapp}
                          onChange={(e) =>
                            handleFieldChange('whatsapp', e.target.value)
                          }
                          className="w-full bg-transparent px-3 py-2.5 text-body-2 text-neutral-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-body-3 font-semibold text-neutral-500">
                        Alamat Email
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          handleFieldChange('email', e.target.value)
                        }
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                      />
                    </div>
                  </div>

                  {/* JENIS KELAMIN */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-body-3 font-semibold text-neutral-500">
                      Jenis Kelamin
                    </span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {['Laki-laki', 'Perempuan'].map((option) => {
                        const selected = form.gender === option;
                        return (
                          <label
                            key={option}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-body-2 transition-colors ${
                              selected
                                ? 'border-primary-300 bg-primary-100/20 font-medium text-primary-500'
                                : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100/60'
                            }`}
                          >
                            <input
                              type="radio"
                              name="gender"
                              checked={selected}
                              onChange={() => handleFieldChange('gender', option)}
                              className="h-4 w-4 accent-primary-400"
                            />
                            <span>{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* KARTU: BUKU ALAMAT PENGIRIMAN */}
              <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                      <Icons.MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-body-1 font-bold text-primary-500">
                        Buku Alamat Pengiriman
                      </h2>
                      <p className="text-body-3 text-neutral-400">
                        Titik penjemputan logistik hasil tani dan kiriman paket
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="inline-flex shrink-0 items-center gap-1 text-body-3 font-semibold text-primary-400 hover:text-primary-500 cursor-pointer"
                  >
                    <Icons.Plus className="h-3.5 w-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="flex flex-col gap-3.5">
                  {ADDRESSES.map((addr) => (
                    <div
                      key={addr.id}
                      className="rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-body-2 font-bold text-primary-500">
                            {addr.title}
                          </h3>
                          {addr.badges.map((badge) => (
                            <span
                              key={badge.label}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.style}`}
                            >
                              {badge.label}
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          aria-label={`Ubah ${addr.title}`}
                          className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-primary-500 cursor-pointer"
                        >
                          <Icons.Edit className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="mt-1.5 text-body-2 font-semibold text-neutral-500">
                        {addr.recipient}
                      </p>
                      <p className="mt-0.5 text-body-3 text-neutral-400">
                        {addr.street}
                      </p>
                      <p className="mt-1.5 text-body-3 text-neutral-400">
                        {addr.landmark}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* KOLOM KANAN (5 KOLOM) */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {/* KARTU: KEAMANAN AKUN */}
              <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                <div className="mb-5 flex items-center gap-3 border-b border-neutral-200 pb-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                    <Icons.Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Keamanan Akun
                    </h2>
                    <p className="text-body-3 text-neutral-400">
                      Lindungi saldo dompet dan transaksi hasil tani
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        Kata Sandi
                      </p>
                      <p className="text-body-3 text-neutral-400">
                        Diperbarui 3 bulan lalu
                      </p>
                    </div>
                    <button
                      type="button"
                      className="rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                    >
                      Ubah Sandi
                    </button>
                  </div>

                  <div className="rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-body-2 font-semibold text-primary-500">
                          Verifikasi 2 Langkah
                        </p>
                        <p className="text-body-3 text-neutral-400">
                          Kirim kode OTP via WhatsApp
                        </p>
                      </div>
                      <ToggleSwitch
                        checked={form.twoFactor}
                        onChange={() =>
                          handleFieldChange('twoFactor', !form.twoFactor)
                        }
                        label="Verifikasi 2 Langkah"
                      />
                    </div>

                    <p className="mt-3 border-t border-neutral-200 pt-2.5 text-body-3 text-tertiary-400">
                      Aktif untuk penarikan dana hasil penjualan BUMDes
                    </p>
                  </div>
                </div>
              </section>

              {/* KARTU: NOTIFIKASI DESA */}
              <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                <div className="mb-5 flex items-center gap-3 border-b border-neutral-200 pb-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary-500">
                    <Icons.Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Notifikasi Desa
                    </h2>
                    <p className="text-body-3 text-neutral-400">
                      Pemberitahuan pasar dan pembaruan BUMDes
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        Pembaruan Harga Komoditas Desa
                      </p>
                      <p className="text-body-3 text-neutral-400">
                        Info fluktuasi harga beras, cabai, &amp; jagung lokal mingguan
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={form.priceUpdateNotif}
                      onChange={() =>
                        handleFieldChange(
                          'priceUpdateNotif',
                          !form.priceUpdateNotif
                        )
                      }
                      label="Pembaruan Harga Komoditas Desa"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        Peringatan Orderan Masuk Segera
                      </p>
                      <p className="text-body-3 text-neutral-400">
                        Pemberitahuan instan via WA saat pembeli checkout
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={form.orderAlertNotif}
                      onChange={() =>
                        handleFieldChange(
                          'orderAlertNotif',
                          !form.orderAlertNotif
                        )
                      }
                      label="Peringatan Orderan Masuk Segera"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        Agenda &amp; Pelatihan UMKM
                      </p>
                      <p className="text-body-3 text-neutral-400">
                        Informasi bimbingan digital dan subsidi pupuk desa
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={form.agendaNotif}
                      onChange={() =>
                        handleFieldChange('agendaNotif', !form.agendaNotif)
                      }
                      label="Agenda & Pelatihan UMKM"
                    />
                  </div>
                </div>
              </section>

              {/* KARTU AKSI SIMPAN / BATAL */}
              <section className="rounded-2xl border border-neutral-200 bg-white p-5">
                <p className="text-center text-body-3 text-neutral-400">
                  {savedNotice ||
                    'Semua pembaruan disinkronkan aman ke server DesaKita'}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-body-2 font-semibold text-neutral-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-400 px-4 py-2 text-body-2 font-semibold text-white transition-colors hover:bg-primary-500 cursor-pointer"
                  >
                    <Icons.Save className="h-4 w-4" />
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}