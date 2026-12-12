import React, { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import Input from '../../components/ui/Input';
import { loginUser, saveAuthSession } from '../../services/api';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [adminPortalRequired, setAdminPortalRequired] = useState(false);
  const [info, setInfo] = useState(location.state?.successMessage || '');

  const handleGoogleSuccess = useCallback(() => {
    const from = location.state?.from;
    const destination = from?.pathname
      ? `${from.pathname}${from.search || ''}`
      : '/beranda';
    navigate(destination, { replace: true });
  }, [location.state, navigate]);

  const handleGoogleError = useCallback((msg, err) => {
    setAdminPortalRequired(Boolean(err?.data?.adminPortalRequired));
    setError(msg || 'Gagal masuk dengan Google.');
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) {
      setError('');
      setAdminPortalRequired(false);
    }
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextFieldErrors = {};
    const trimmedEmail = formData.email.trim();

    if (!trimmedEmail) {
      nextFieldErrors.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextFieldErrors.email = 'Format email tidak valid.';
    }

    if (!formData.password) {
      nextFieldErrors.password = 'Password wajib diisi.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError('');
      setAdminPortalRequired(false);
      return;
    }

    setFieldErrors({});
    setError('');
    setAdminPortalRequired(false);
    setInfo('');

    try {
      setLoading(true);
      const data = await loginUser({
        email: trimmedEmail,
        password: formData.password,
      });

      saveAuthSession({ token: data.token, user: data.user });
      const from = location.state?.from;
      const destination = from?.pathname
        ? `${from.pathname}${from.search || ''}`
        : '/beranda';
      navigate(destination, { replace: true });
    } catch (err) {
      setAdminPortalRequired(Boolean(err?.data?.adminPortalRequired));
      setError(err.message || 'Gagal masuk. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Selamat Datang Kembali"
      subtitle="Masuk untuk menjelajahi katalog komoditas panen dan produk UMKM desa."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 w-full">
        <div className="mb-1">
          <h2 className="text-2xl font-primary font-bold text-primary-500 tracking-tight">
            Masuk ke Akun
          </h2>
          <p className="mt-1 text-body-2 font-primary text-neutral-400">
            Masukkan email dan password yang sudah terdaftar.
          </p>
        </div>

        {info && (
          <div className="text-body-3 font-primary text-tertiary-400 bg-tertiary-100/35 border border-tertiary-200 rounded-lg px-3.5 py-2.5">
            {info}
          </div>
        )}

        {error && (
          <div className="text-body-3 font-primary text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            <p>{error}</p>
            {adminPortalRequired && (
              <Link
                to="/admin/login"
                className="mt-1.5 inline-block font-bold text-primary-500 underline hover:text-primary-400"
              >
                Buka Portal Login Admin &rarr;
              </Link>
            )}
          </div>
        )}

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

        {/* Field Password + Lupa Password Sejajar */}
        <div className="flex flex-col gap-1.5 w-full">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-body-2 leading-[18px] font-primary font-semibold text-neutral-500"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() =>
                setInfo('Fitur reset password belum tersedia. Silakan hubungi admin desa.')
              }
              className="text-body-3 font-primary font-semibold text-primary-400 hover:text-primary-500 hover:underline cursor-pointer"
            >
              Lupa password?
            </button>
          </div>

          <Input
            type="password"
            name="password"
            placeholder="Masukkan password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            error={fieldErrors.password}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 mt-2 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white font-primary font-bold text-body-2 transition cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>

        <GoogleAuthButton
          text="signin_with"
          disabled={loading}
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />

        {/* Link ke Register */}
        <p className="text-center text-body-2 font-primary text-neutral-400 mt-2">
          Belum punya akun?{' '}
          <Link to="/register" className="text-primary-400 hover:text-primary-500 font-bold hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
