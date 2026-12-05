import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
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
  const [info, setInfo] = useState(location.state?.successMessage || '');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    try {
      setLoading(true);
      const data = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      saveAuthSession({ token: data.token, user: data.user });
      navigate('/beranda');
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Selamat Datang!">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
        <div>
          <h2 className="text-xl font-primary font-bold text-primary-500">
            Masuk ke Akun
          </h2>
          <p className="mt-1 text-body-2 font-primary text-slate-600">
            Mohon masukkan email dan password Anda.
          </p>
        </div>

        {info && (
          <div className="text-body-3 font-primary text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
            {info}
          </div>
        )}

        {error && (
          <div className="text-body-3 font-primary text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
            {error}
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
          required
        />

        {/* Field Password + Lupa Password Sejajar */}
        <div className="flex flex-col gap-1.5 w-full">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-body-2 leading-[18px] font-primary font-bold text-black"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() =>
                setInfo('Fitur reset password belum tersedia. Silakan hubungi admin desa.')
              }
              className="text-body-3 font-primary font-bold text-primary-500 hover:underline cursor-pointer"
            >
              Lupa Password?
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
            required
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full py-2.5 mt-1 flex items-center justify-center"
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </Button>

        {/* Link ke Register */}
        <p className="text-center text-body-2 font-primary leading-4.5 text-black mt-1">
          Belum punya akun?{' '}
          <Link to="/register" className="text-primary-500 font-bold hover:underline">
            Daftar
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
