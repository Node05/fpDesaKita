import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import Button from '../../components/ui/Button';
import {
  changePassword,
  clearAuthSession,
  deleteUserAccount,
  getCurrentUser,
  getStoredUser,
  saveAuthSession,
  updateUserProfile,
} from '../../services/api';

const TABS = [
  { id: 'akun', label: 'Akun' },
  { id: 'keamanan', label: 'Keamanan' },
  { id: 'notifikasi', label: 'Notifikasi' },
  { id: 'bantuan', label: 'Bantuan' },
];

const DEFAULT_PREFS = {
  orderUpdates: true,
  paymentUpdates: true,
  promoVoucher: true,
  storeUpdates: false,
};

const ROLE_LABELS = {
  pembeli: 'Pembeli',
  penjual: 'Penjual UMKM',
  admin: 'Admin',
};

const NOTIF_ITEMS = [
  {
    key: 'orderUpdates',
    label: 'Status Pesanan',
    desc: 'Pembaruan saat pesanan dikemas, dikirim, dan tiba di tujuan.',
  },
  {
    key: 'paymentUpdates',
    label: 'Konfirmasi Pembayaran',
    desc: 'Pemberitahuan otomatis saat pembayaran QRIS terverifikasi.',
  },
  {
    key: 'promoVoucher',
    label: 'Promo & Voucher',
    desc: 'Informasi diskon musiman dan kode voucher belanja DesaKita.',
  },
  {
    key: 'storeUpdates',
    label: 'Toko Favorit',
    desc: 'Kabar panen dan produk terbaru dari UMKM langganan.',
  },
];

const CARE_LINKS = [
  {
    label: 'Cara Belanja',
    desc: 'Langkah memilih produk hingga menyelesaikan pembayaran.',
    to: '/cara-belanja',
  },
  {
    label: 'Transaksi Escrow',
    desc: 'Bagaimana DesaKita melindungi dana sampai barang diterima.',
    to: '/transaksi-escrow',
  },
  {
    label: 'Jaminan Pengembalian',
    desc: 'Ketentuan pengajuan komplain dan pengembalian dana.',
    to: '/jaminan-pengembalian',
  },
  {
    label: 'Syarat & Ketentuan',
    desc: 'Aturan penggunaan layanan untuk pembeli dan penjual.',
    to: '/syarat-ketentuan',
  },
  {
    label: 'Kebijakan Privasi',
    desc: 'Cara data akun dan transaksi Anda disimpan dan dilindungi.',
    to: '/kebijakan-privasi',
  },
  {
    label: 'Tentang DesaKita',
    desc: 'Mengenal misi pemberdayaan produk UMKM desa.',
    to: '/tentang',
  },
];

function getPrefsKey(userId) {
  return `desakita_settings_prefs_${userId || 'guest'}`;
}

function loadPrefs(userId) {
  try {
    const raw = localStorage.getItem(getPrefsKey(userId));
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function formatJoinDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
        checked ? 'bg-primary-400' : 'bg-neutral-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function PengaturanUmum() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('akun');
  const [user, setUser] = useState(() => getStoredUser());
  const [prefs, setPrefs] = useState(() => loadPrefs(getStoredUser()?.id));
  const [savedPrefNote, setSavedPrefNote] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const [confirmLogout, setConfirmLogout] = useState(false);

  // Edit profil (Nama & Email) tersambung ke PUT /api/auth/profile
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Hapus / Nonaktifkan Akun (Soft-delete is_active = false)
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((res) => {
        if (!active || !res?.user) return;
        setUser(res.user);
        setProfileForm({
          name: res.user.name || '',
          email: res.user.email || '',
        });
        setPrefs(loadPrefs(res.user.id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileForm.name.trim()) {
      setProfileError('Nama lengkap wajib diisi.');
      return;
    }
    if (!profileForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email.trim())) {
      setProfileError('Format alamat email tidak valid.');
      return;
    }

    setProfileLoading(true);
    try {
      const res = await updateUserProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      });
      if (res?.user) {
        setUser(res.user);
        saveAuthSession({ user: res.user, token: res.token });
      }
      setProfileSuccess(res?.message || 'Profil berhasil diperbarui.');
      setEditingProfile(false);
    } catch (err) {
      setProfileError(err.message || 'Gagal memperbarui profil.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleDeleteAccountSubmit = async (e) => {
    e.preventDefault();
    setDeleteError('');
    if (!deletePassword) {
      setDeleteError('Masukkan kata sandi saat ini untuk konfirmasi.');
      return;
    }

    setDeleteLoading(true);
    try {
      await deleteUserAccount({
        password: deletePassword,
        reason: deleteReason,
      });
      clearAuthSession();
      navigate('/login', {
        replace: true,
        state: {
          successMessage: 'Akun Anda telah dinonaktifkan. Terima kasih telah menggunakan DesaKita.',
        },
      });
    } catch (err) {
      setDeleteError(err.message || 'Gagal menonaktifkan akun.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleTogglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(getPrefsKey(user?.id), JSON.stringify(next));
      return next;
    });
    setSavedPrefNote(true);
    window.clearTimeout(handleTogglePref._timer);
    handleTogglePref._timer = window.setTimeout(() => setSavedPrefNote(false), 2000);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordError('Semua kolom kata sandi wajib diisi.');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Kata sandi baru minimal 6 karakter.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSuccess(res?.message || 'Kata sandi berhasil diperbarui.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <UserLayout>
      <div className="font-primary text-neutral-500">
        <h1 className="text-heading-2 font-bold text-primary-500">
          Pengaturan
        </h1>

        {/* Tab Navigasi */}
        <div className="mt-4 flex flex-wrap gap-1 border-b border-neutral-200">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer border-b-2 px-4 py-2.5 text-body-2 font-semibold transition ${
                  isActive
                    ? 'border-primary-400 text-primary-500'
                    : 'border-transparent text-neutral-400 hover:text-neutral-500'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB: AKUN */}
        {activeTab === 'akun' && (
          <div className="mt-6 space-y-5">
            <section className="rounded-2xl border border-neutral-200 bg-white">
              {/* Identitas Ringkas */}
              <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:px-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-500 text-body-1 font-bold text-white">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-body-1 font-bold text-primary-500">
                      {user?.name || 'Pengguna DesaKita'}
                    </h2>
                    <p className="truncate text-body-2 text-neutral-400">
                      {user?.email || '-'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileError('');
                    setProfileSuccess('');
                    setProfileForm({ name: user?.name || '', email: user?.email || '' });
                    setEditingProfile((prev) => !prev);
                  }}
                  className="shrink-0 cursor-pointer rounded-xl border border-neutral-300 bg-white px-4 py-2 text-body-2 font-semibold text-primary-500 transition hover:bg-neutral-100"
                >
                  {editingProfile ? 'Batal' : 'Ubah Profil'}
                </button>
              </div>

              {profileSuccess && (
                <div className="mx-6 mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-body-3 font-medium text-emerald-700 sm:mx-8">
                  {profileSuccess}
                </div>
              )}

              {/* Detail atau Form Edit Profil */}
              {editingProfile ? (
                <form
                  onSubmit={handleProfileSubmit}
                  noValidate
                  className="space-y-4 border-t border-neutral-200 p-6 sm:px-8"
                >
                  {profileError && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-body-3 font-medium text-red-700">
                      {profileError}
                    </p>
                  )}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, name: e.target.value }))
                        }
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-body-2 text-neutral-500 outline-none transition focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                        Alamat Email
                      </label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, email: e.target.value }))
                        }
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-body-2 text-neutral-500 outline-none transition focus:border-primary-400"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={profileLoading}
                      className="text-body-2!"
                    >
                      {profileLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 gap-6 border-t border-neutral-200 p-6 sm:grid-cols-2 sm:px-8">
                  <div>
                    <p className="text-body-3 text-neutral-400">Nama Lengkap</p>
                    <p className="mt-1 text-body-2 font-semibold text-primary-500">
                      {user?.name || '-'}
                    </p>
                  </div>

                  <div>
                    <p className="text-body-3 text-neutral-400">Alamat Email</p>
                    <p className="mt-1 text-body-2 font-semibold text-primary-500">
                      {user?.email || '-'}
                    </p>
                  </div>

                  <div>
                    <p className="text-body-3 text-neutral-400">Peran Akun</p>
                    <p className="mt-1 text-body-2 font-semibold text-primary-500">
                      {ROLE_LABELS[user?.role] || user?.role || 'Pembeli'}
                    </p>
                  </div>

                  <div>
                    <p className="text-body-3 text-neutral-400">Bergabung Sejak</p>
                    <p className="mt-1 text-body-2 font-semibold text-primary-500">
                      {formatJoinDate(user?.created_at)}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Keluar dari Akun */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center sm:px-8">
              <div>
                <h3 className="text-body-1 font-bold text-primary-500">
                  Keluar dari Akun
                </h3>
                <p className="mt-0.5 text-body-3 text-neutral-400">
                  Akhiri sesi login Anda di perangkat ini.
                </p>
              </div>

              {!confirmLogout ? (
                <button
                  type="button"
                  onClick={() => setConfirmLogout(true)}
                  className="w-fit shrink-0 cursor-pointer rounded-xl border border-red-200 px-5 py-2 text-body-2 font-semibold text-red-600 transition-colors hover:bg-red-50"
                >
                  Keluar
                </button>
              ) : (
                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmLogout(false)}
                    className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2 text-body-3 font-semibold text-neutral-500 transition-colors hover:bg-neutral-100"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-body-3 font-semibold text-white transition-colors hover:bg-red-700"
                  >
                    Ya, Keluar
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB: KEAMANAN */}
        {activeTab === 'keamanan' && (
          <div className="mt-6 space-y-5">
            <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <h2 className="text-body-1 font-bold text-primary-500">
                    Ubah Kata Sandi
                  </h2>
                  <p className="mt-1 text-body-3 leading-relaxed text-neutral-400">
                    Gunakan minimal 6 karakter yang berbeda dari kata sandi sebelumnya.
                  </p>
                </div>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="space-y-4 md:col-span-8 md:max-w-lg"
                >
                  {passwordError && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-body-3 font-medium text-red-700">
                      {passwordError}
                    </p>
                  )}

                  {passwordSuccess && (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-body-3 font-medium text-emerald-700">
                      {passwordSuccess}
                    </p>
                  )}

                  <div>
                    <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                      Kata Sandi Saat Ini
                    </label>
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => {
                        setPasswordError('');
                        setPasswordSuccess('');
                        setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }));
                      }}
                      placeholder="Masukkan kata sandi saat ini"
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-body-2 text-neutral-500 outline-none transition focus:border-primary-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                      Kata Sandi Baru
                    </label>
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => {
                        setPasswordError('');
                        setPasswordSuccess('');
                        setPasswordForm((p) => ({ ...p, newPassword: e.target.value }));
                      }}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-body-2 text-neutral-500 outline-none transition focus:border-primary-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => {
                        setPasswordError('');
                        setPasswordSuccess('');
                        setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }));
                      }}
                      placeholder="Ulangi kata sandi baru"
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-body-2 text-neutral-500 outline-none transition focus:border-primary-400"
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 pt-0.5 text-body-3 text-neutral-400">
                    <input
                      type="checkbox"
                      checked={showPasswords}
                      onChange={(e) => setShowPasswords(e.target.checked)}
                      className="h-4 w-4 accent-primary-400"
                    />
                    <span>Tampilkan kata sandi</span>
                  </label>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={passwordLoading}
                      className="text-body-2!"
                    >
                      {passwordLoading ? 'Menyimpan...' : 'Simpan Kata Sandi'}
                    </Button>
                  </div>
                </form>
              </div>
            </section>

            {/* Hapus / Nonaktifkan Akun (Soft-Delete is_active = false) */}
            {user?.role !== 'admin' && (
              <section className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-white p-6 sm:flex-row sm:items-center sm:px-8">
                <div>
                  <h3 className="text-body-1 font-bold text-red-700">
                    Hapus Akun
                  </h3>
                  <p className="mt-0.5 text-body-3 text-neutral-400 max-w-lg">
                    Akun Anda akan dinonaktifkan secara permanen sehingga tidak dapat digunakan untuk masuk kembali. Riwayat transaksi tetap disimpan untuk keperluan audit.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDeleteError('');
                    setDeletePassword('');
                    setDeleteReason('');
                    setShowDeleteModal(true);
                  }}
                  className="w-fit shrink-0 cursor-pointer rounded-xl border border-red-300 bg-red-50 px-5 py-2 text-body-2 font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                >
                  Hapus Akun
                </button>
              </section>
            )}
          </div>
        )}

        {/* TAB: NOTIFIKASI */}
        {activeTab === 'notifikasi' && (
          <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <h2 className="text-body-1 font-bold text-primary-500">
                  Notifikasi
                </h2>
                <p className="mt-1 text-body-3 leading-relaxed text-neutral-400">
                  Pilih jenis pemberitahuan yang ingin Anda terima selama berbelanja.
                </p>
                {savedPrefNote && (
                  <p className="mt-3 text-body-3 font-medium text-tertiary-400">
                    Perubahan tersimpan.
                  </p>
                )}
              </div>

              <div className="divide-y divide-neutral-200 md:col-span-8">
                {NOTIF_ITEMS.map((item, idx) => (
                  <div
                    key={item.key}
                    className={`flex items-center justify-between gap-6 ${
                      idx === 0 ? 'pb-4' : idx === NOTIF_ITEMS.length - 1 ? 'pt-4' : 'py-4'
                    }`}
                  >
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-body-3 text-neutral-400">
                        {item.desc}
                      </p>
                    </div>
                    <Toggle
                      checked={prefs[item.key]}
                      onChange={() => handleTogglePref(item.key)}
                      label={item.label}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB: BANTUAN */}
        {activeTab === 'bantuan' && (
          <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <h2 className="text-body-1 font-bold text-primary-500">
                  DesaKita Care
                </h2>
                <p className="mt-1 text-body-3 leading-relaxed text-neutral-400">
                  Panduan belanja, keamanan transaksi, dan kebijakan platform.
                </p>
              </div>

              <div className="divide-y divide-neutral-200 md:col-span-8">
                {CARE_LINKS.map((item, idx) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`group flex items-center justify-between gap-4 transition-colors ${
                      idx === 0 ? 'pb-4' : idx === CARE_LINKS.length - 1 ? 'pt-4' : 'py-4'
                    }`}
                  >
                    <div>
                      <p className="text-body-2 font-semibold text-primary-500 transition-colors group-hover:text-primary-400">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-body-3 text-neutral-400">
                        {item.desc}
                      </p>
                    </div>
                    <svg
                      className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
        {/* Modal Konfirmasi Hapus Akun */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h3 className="text-body-1 font-bold text-red-700">
                  Konfirmasi Hapus Akun
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="cursor-pointer text-neutral-400 hover:text-neutral-600 text-lg leading-none"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleDeleteAccountSubmit} className="mt-4 space-y-4">
                <p className="text-body-3 leading-relaxed text-neutral-500">
                  Setelah dinonaktifkan, Anda tidak dapat lagi masuk menggunakan akun{' '}
                  <strong className="text-primary-500">{user?.email}</strong>. Masukkan kata sandi untuk melanjutkan.
                </p>

                {deleteError && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-body-3 font-medium text-red-700">
                    {deleteError}
                  </p>
                )}

                <div>
                  <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                    Alasan Penghapusan (Opsional)
                  </label>
                  <select
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-primary-400"
                  >
                    <option value="">Pilih alasan (opsional)</option>
                    <option value="Sudah tidak menggunakan aplikasi">Sudah tidak menggunakan aplikasi</option>
                    <option value="Ingin membuat akun baru">Ingin membuat akun baru</option>
                    <option value="Pertimbangan privasi">Pertimbangan privasi</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                    Kata Sandi Saat Ini
                  </label>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => {
                      setDeleteError('');
                      setDeletePassword(e.target.value);
                    }}
                    placeholder="Masukkan kata sandi Anda"
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-body-2 text-neutral-500 outline-none focus:border-red-400"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={deleteLoading}
                    onClick={() => setShowDeleteModal(false)}
                    className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2 text-body-3 font-semibold text-neutral-500 hover:bg-neutral-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={deleteLoading}
                    className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-body-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleteLoading ? 'Memproses...' : 'Ya, Hapus Akun'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}
