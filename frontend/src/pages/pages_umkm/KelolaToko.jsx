import React, { useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import SidebarUmkm from '../../components/layout/SidebarUmkm';

const Icons = {
  Store: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  MapPin: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Clock: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Bank: ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="21" x2="21" y2="21" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <polyline points="5 6 12 3 19 6" />
      <line x1="4" y1="10" x2="4" y2="21" />
      <line x1="10" y1="10" x2="10" y2="21" />
      <line x1="14" y1="10" x2="14" y2="21" />
      <line x1="20" y1="10" x2="20" y2="21" />
    </svg>
  ),
  Plus: ({ className = 'h-3.5 w-3.5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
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

const INITIAL_STORE = {
  storeName: 'Nasi Gurih Dua Putra',
  tagline: 'Nasi gurih terenak!',
  category: 'Makanan/Minuman',
  whatsapp: '813-8921-9980',
  owner: 'Bapak Hafid (CEO Hafid Trans)',
  address: 'Jalan Kota Tulungagung',
  coords: 'Lat: -6.6572, Long: 106.8491',
  description:
    'Kami adalah gabungan 18 petani swadaya di lereng bukit Sukamaju yang menanam aneka palawija dan kopi robusta tanpa pestisida kimia sintetis. Didukung langsung oleh BUMDes Sukamaju sejak 2021 untuk memutus rantai tengkulak dan menghadirkan kesegaran langsung ke dapur Anda.',
  isOpen: true,
};

const SCHEDULE_ROWS = [
  { day: 'Senin - Jumat', hours: '07.00 - 17.00 WIB', closed: false },
  { day: 'Sabtu', hours: '07.00 - 15.00 WIB', closed: false },
  { day: 'Minggu / Libur Desa', hours: 'Tutup (Panen)', closed: true },
];

const BANK_ACCOUNTS = [
  {
    id: 'bank-1',
    tag: 'Utama',
    bankName: 'Bank BJB / BPD Jabar',
    accountNumber: '3829-0192-8821',
    holderName: 'a.n BUMDES SUKAMAJU Q-TANI',
  },
  {
    id: 'bank-2',
    tag: 'Cadangan',
    bankName: 'Bank BNI Cabang Bogor',
    accountNumber: '0821-4491-002',
    holderName: 'a.n MULYONO KELOMPOK TANI',
  },
];

export default function KelolaToko() {
  const [form, setForm] = useState(INITIAL_STORE);
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (key, value) => {
    setStatusMessage('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setStatusMessage('Perubahan identitas toko berhasil disimpan.');
  };

  const handleReset = () => {
    setForm(INITIAL_STORE);
    setStatusMessage('Perubahan dibatalkan.');
  };

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500">
      <Navbar />

      <div className="mx-auto flex max-w-[1360px] flex-col gap-7 px-4 py-7 sm:px-6 lg:flex-row lg:items-start lg:gap-8 lg:px-8">
        <div className="w-full shrink-0 lg:w-[250px]">
          <SidebarUmkm activeId="kelola-toko" />
        </div>

        {/* AREA KONTEN UTAMA */}
        <form onSubmit={handleSave} className="min-w-0 flex-1">
          <div className="flex flex-col gap-6">
            {/* HEADER HALAMAN */}
            <header className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-[28px] font-bold tracking-tight text-primary-500 sm:text-[32px]">
                  Kelola Profil &amp; Identitas Toko
                </h1>
                <p className="mt-1 text-body-2 text-neutral-400">
                  Atur nama toko, deskripsi usaha warga, alamat penjemputan hasil tani, dan jam operasional toko Anda di DesaKita.
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-tertiary-100/35 px-3.5 py-1.5 text-body-3 font-semibold text-tertiary-400">
                <span className="h-2 w-2 rounded-full bg-tertiary-300" />
                {form.isOpen ? 'Toko Buka' : 'Toko Tutup'}
              </span>
            </header>

            {/* GRID 2 KOLOM */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* KOLOM KIRI (8 KOLOM) */}
              <div className="flex flex-col gap-6 lg:col-span-8">
                {/* 1. IDENTITAS & NAMA TOKO UMKM */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-5 flex items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      1. Identitas &amp; Nama Toko UMKM
                    </h2>
                    <span className="rounded-full bg-tertiary-100/35 px-3 py-0.5 text-body-3 font-semibold text-tertiary-400">
                      Sesuai KTP Warga
                    </span>
                  </div>

                  {/* BANNER & LOGO */}
                  <div className="mb-5">
                    <p className="mb-2 text-body-3 font-semibold text-neutral-500">
                      Visual Toko (Banner &amp; Logo UMKM)
                    </p>

                    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                      <img
                        src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80"
                        alt="Banner Toko UMKM"
                        className="h-44 w-full object-cover"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-primary-500">
                          <Icons.Store className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-body-2 font-semibold text-primary-500">
                            Logo / Lambang Usaha
                          </p>
                          <p className="text-body-3 text-neutral-400">
                            Format PNG atau JPG maks 3MB (disarankan 500 × 500 px)
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                      >
                        Ubah Foto
                      </button>
                    </div>
                  </div>

                  {/* FORM IDENTITAS */}
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-body-3 font-semibold text-neutral-500">
                        Nama Toko UMKM *
                      </label>
                      <input
                        type="text"
                        maxLength={50}
                        value={form.storeName}
                        onChange={(e) =>
                          handleChange('storeName', e.target.value)
                        }
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                      />
                      <p className="text-body-3 text-neutral-400">
                        Gunakan nama yang mudah dikenali warga dan pembeli luar desa (maksimal 50 karakter).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-body-3 font-semibold text-neutral-500">
                          Slogan / Tagline Toko
                        </label>
                        <input
                          type="text"
                          value={form.tagline}
                          onChange={(e) =>
                            handleChange('tagline', e.target.value)
                          }
                          className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-body-3 font-semibold text-neutral-500">
                          Kategori Usaha
                        </label>
                        <select
                          value={form.category}
                          onChange={(e) =>
                            handleChange('category', e.target.value)
                          }
                          className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                        >
                          <option value="Makanan/Minuman">
                            Makanan/Minuman
                          </option>
                          <option value="Hasil Tani & Panen">
                            Hasil Tani &amp; Panen
                          </option>
                          <option value="Kerajinan Desa">
                            Kerajinan Desa
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. KONTAK & PENJEMPUTAN LOGISTIK DESA */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-5 border-b border-neutral-200 pb-4">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      2. Kontak &amp; Penjemputan Logistik Desa
                    </h2>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-body-3 font-semibold text-neutral-500">
                          Nomor WhatsApp Pengelola *
                        </label>
                        <div className="flex overflow-hidden rounded-lg border border-neutral-200 bg-white focus-within:border-primary-300">
                          <span className="flex items-center border-r border-neutral-200 bg-neutral-100 px-3 text-body-3 font-bold text-neutral-400">
                            +62
                          </span>
                          <input
                            type="text"
                            value={form.whatsapp}
                            onChange={(e) =>
                              handleChange('whatsapp', e.target.value)
                            }
                            className="w-full bg-transparent px-3 py-2.5 text-body-2 text-neutral-500 outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-body-3 font-semibold text-neutral-500">
                          Nama Pemilik
                        </label>
                        <input
                          type="text"
                          value={form.owner}
                          onChange={(e) => handleChange('owner', e.target.value)}
                          className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-body-3 font-semibold text-neutral-500">
                        Alamat Lengkap Toko
                      </label>
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => handleChange('address', e.target.value)}
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-300"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-body-3 font-semibold text-neutral-500">
                          Titik Pin GPS
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setStatusMessage('Titik koordinat GPS diperbarui.')
                          }
                          className="inline-flex items-center gap-1 text-body-3 font-semibold text-primary-400 hover:text-primary-500 cursor-pointer"
                        >
                          <Icons.MapPin className="h-3.5 w-3.5" />
                          <span>Perbarui Titik</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200/80 bg-neutral-100/70 px-4 py-3 text-body-3">
                        <span className="font-medium text-neutral-500">
                          {form.address}
                        </span>
                        <span className="font-semibold text-primary-500">
                          {form.coords}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 3. DESKRIPSI TOKO */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-4 border-b border-neutral-200 pb-3">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      3. Deskripsi Toko
                    </h2>
                  </div>

                  <p className="mb-2.5 text-body-3 text-neutral-400">
                    Ceritakan sejarah usaha, cara produksi, atau keunggulan produk agar pembeli lebih yakin.
                  </p>

                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      handleChange('description', e.target.value)
                    }
                    className="w-full rounded-xl border border-neutral-200 bg-white p-3.5 text-body-2 leading-relaxed text-neutral-500 outline-none focus:border-primary-300"
                  />
                </section>
              </div>

              {/* KOLOM KANAN (4 KOLOM) */}
              <div className="flex flex-col gap-6 lg:col-span-4">
                {/* OPERASIONAL TOKO */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-5">
                  <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Operasional Toko
                    </h2>
                    <Icons.Clock className="h-4 w-4 text-neutral-400" />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5">
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        Status Toko Saat Ini
                      </p>
                      <p className="text-body-3 font-semibold text-tertiary-400">
                        {form.isOpen ? 'Toko Sedang Buka' : 'Toko Tutup'}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.isOpen}
                      onClick={() => handleChange('isOpen', !form.isOpen)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        form.isOpen ? 'bg-primary-400' : 'bg-neutral-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          form.isOpen ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-4 divide-y divide-neutral-200 text-body-3">
                    {SCHEDULE_ROWS.map((row) => (
                      <div
                        key={row.day}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="text-neutral-400">{row.day}</span>
                        <span
                          className={`font-semibold ${
                            row.closed
                              ? 'text-primary-400'
                              : 'text-primary-500'
                          }`}
                        >
                          {row.hours}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="mt-3 w-full rounded-lg border border-neutral-200 bg-white py-2 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                  >
                    Atur Hari Libur &amp; Jam Khusus
                  </button>
                </section>

                {/* PENCAIRAN HASIL */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-5">
                  <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-3">
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Pencairan Hasil
                    </h2>
                    <Icons.Bank className="h-4 w-4 text-neutral-400" />
                  </div>

                  <p className="mb-3.5 text-body-3 leading-relaxed text-neutral-400">
                    Hasil penjualan escrow ditransfer otomatis setiap hari Kamis ke rekening terdaftar.
                  </p>

                  <div className="flex flex-col gap-3">
                    {BANK_ACCOUNTS.map((acc) => (
                      <div
                        key={acc.id}
                        className="rounded-xl border border-neutral-200/80 bg-neutral-100/60 p-3.5"
                      >
                        <span className="rounded-full bg-primary-100/45 px-2.5 py-0.5 text-[11px] font-semibold text-primary-500">
                          {acc.tag}
                        </span>
                        <p className="mt-2 text-body-3 font-semibold text-primary-500">
                          {acc.bankName}
                        </p>
                        <p className="mt-0.5 text-body-2 font-bold text-neutral-500">
                          {acc.accountNumber}
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-400">
                          {acc.holderName}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white py-2 text-body-3 font-semibold text-primary-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                  >
                    <Icons.Plus className="h-3.5 w-3.5" />
                    <span>Tambah Rekening Bank</span>
                  </button>
                </section>

                {/* KREDIBILITAS TOKO */}
                <section className="rounded-2xl border border-neutral-200 bg-white p-5">
                  <h2 className="mb-3 border-b border-neutral-200 pb-3 text-body-1 font-bold text-primary-500">
                    Kredibilitas Toko
                  </h2>

                  <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3">
                    <div>
                      <span className="text-[28px] font-bold text-primary-500">
                        4.9
                      </span>
                      <span className="ml-1 text-body-3 text-neutral-400">
                        /5.0
                      </span>
                    </div>
                    <span className="text-body-3 text-neutral-400">
                      Dari 342 ulasan
                    </span>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 text-body-3">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">
                        Ketepatan Panen &amp; Kemas
                      </span>
                      <span className="font-semibold text-primary-500">
                        98%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">
                        Respon Pesan Masuk
                      </span>
                      <span className="font-semibold text-tertiary-400">
                        95% (&lt; 15 menit)
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* BAR SIMPAN PERUBAHAN */}
            <footer className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-6 py-4 sm:flex-row sm:items-center">
              <p className="text-body-3 text-neutral-400">
                {statusMessage ||
                  'Pastikan data toko sudah sesuai sebelum disimpan.'}
              </p>

              <div className="flex items-center gap-2.5 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-body-2 font-semibold text-neutral-500 transition-colors hover:bg-neutral-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary-400 px-4 py-2 text-body-2 font-semibold text-white transition-colors hover:bg-primary-500 cursor-pointer"
                >
                  <Icons.Save className="h-4 w-4" />
                  <span>Simpan Perubahan Toko</span>
                </button>
              </div>
            </footer>
          </div>
        </form>
      </div>
    </div>
  );
}