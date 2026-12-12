import React, { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import Input from '../../components/ui/Input';
import { registerUser } from '../../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleGoogleSuccess = useCallback(() => {
    navigate('/beranda', { replace: true });
  }, [navigate]);

  const handleGoogleError = useCallback((msg) => {
    setError(msg || 'Gagal mendaftar dengan Google.');
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextFieldErrors = {};
    const trimmedNama = formData.nama.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedNama) {
      nextFieldErrors.nama = 'Nama lengkap wajib diisi.';
    }

    if (!trimmedEmail) {
      nextFieldErrors.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextFieldErrors.email = 'Format email tidak valid.';
    }

    if (!formData.password) {
      nextFieldErrors.password = 'Password wajib diisi.';
    } else if (formData.password.length < 6) {
      nextFieldErrors.password = 'Password minimal 6 karakter.';
    }

    if (!formData.confirmPassword) {
      nextFieldErrors.confirmPassword = 'Konfirmasi password wajib diisi.';
    } else if (formData.password !== formData.confirmPassword) {
      nextFieldErrors.confirmPassword = 'Konfirmasi password tidak cocok.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError('');
      return;
    }

    setFieldErrors({});
    setError('');

    try {
      setLoading(true);
      await registerUser({
        name: trimmedNama,
        email: trimmedEmail,
        password: formData.password,
      });

      navigate('/login', {
        state: {
          successMessage: 'Pendaftaran berhasil! Silakan masuk dengan akun Anda.',
        },
      });
    } catch (err) {
      setError(err.message || 'Gagal mendaftar. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Mulai Bersama DesaKita"
      subtitle="Daftar sekali untuk belanja produk lokal desa, dan kamu juga bisa buka toko UMKM kapan saja lewat pengaturan profil."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5 w-full">
        <div className="mb-1">
          <h2 className="text-2xl font-primary font-bold text-primary-500 tracking-tight">
            Buat Akun Baru
          </h2>
          <p className="mt-1 text-body-2 font-primary text-neutral-400">
            Lengkapi data di bawah ini untuk mendaftar.
          </p>
        </div>

        {error && (
          <div className="text-body-3 font-primary text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </div>
        )}

        <Input
          label="Nama Lengkap"
          type="text"
          name="nama"
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
          value={formData.nama}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.nama}
        />

        <Input
          label="Email"
          type="email"
          name="email"
          placeholder="contoh@email.com"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.email}
        />

        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Minimal 6 karakter"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.password}
        />

        <Input
          label="Konfirmasi Password"
          type="password"
          name="confirmPassword"
          placeholder="Ulangi password"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.confirmPassword}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 mt-2 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white font-primary font-bold text-body-2 transition cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar'}
        </button>

        <GoogleAuthButton
          text="signup_with"
          disabled={loading}
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />

        {/* Link ke Login */}
        <p className="text-center text-body-2 font-primary text-neutral-400 mt-2">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-500 font-bold hover:underline">
            Masuk di sini
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
