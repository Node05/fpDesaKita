import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    try {
      setLoading(true);
      await registerUser({
        name: formData.nama.trim(),
        email: formData.email.trim(),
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
    <AuthLayout title="Selamat Datang!">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 w-full">
        <div>
          <h2 className="text-xl font-primary font-bold text-primary-500">
            Buat Akun Baru
          </h2>
          <p className="mt-1 text-body-2 font-primary text-slate-600">
            Mohon masukkan nama, email, dan password Anda.
          </p>
        </div>

        {error && (
          <div className="text-body-3 font-primary text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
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
          required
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
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Minimal 6 karakter"
          autoComplete="new-password"
          minLength={6}
          value={formData.password}
          onChange={handleChange}
          disabled={loading}
          required
        />

        <Input
          label="Konfirmasi Password"
          type="password"
          name="confirmPassword"
          placeholder="Ulangi password"
          autoComplete="new-password"
          minLength={6}
          value={formData.confirmPassword}
          onChange={handleChange}
          disabled={loading}
          required
        />

        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full py-2.5 mt-1 flex items-center justify-center"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar'}
        </Button>

        {/* Link ke Login */}
        <p className="text-center text-body-2 font-primary leading-4.5 text-black mt-1">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-primary-500 font-bold hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
