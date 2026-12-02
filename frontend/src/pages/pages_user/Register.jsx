import React, { useState } from 'react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function Register() {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Data Register:', formData);
  };

  return (
    <AuthLayout title="Selamat Datang!">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 w-full">
        <p className="text-14px leading-18px text-black">
          Mohon masukkan nama, email, dan password Anda.
        </p>

        <Input
          label="Nama"
          type="text"
          name="nama"
          value={formData.nama}
          onChange={handleChange}
          required
        />

        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <Input
          label="Konfirmasi password"
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />

        {/* Tombol Daftar */}
        <div className="pt-3">
            <Button variant="primary">
            Daftar
            </Button>
        </div>

        {/* Link ke Login */}
        <p className="text-center text-[14px] leading-4.5 text-black mt-2">
          Sudah punya akun?{' '}
          <a href="/login" className="text-primary-500 font-semibold hover:underline">
            Login
          </a>
        </p>
      </form>
    </AuthLayout>
  );
}