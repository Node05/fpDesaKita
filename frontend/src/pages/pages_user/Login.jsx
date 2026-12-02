import React, { useState } from 'react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Link } from 'react-router-dom';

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
        <p className="pt-10 text-body-1 font-primary text-black">
          Mohon masukkan nama dan password Anda.
        </p>

        <Input
          label="Nama"
          type="text"
          name="nama"
          value={formData.nama}
          onChange={handleChange}
          required
        />

        {/* Field Password + Lupa Password Sejajar */}
        <div className="flex flex-col gap-1.5 w-full">
        <div className="flex items-center justify-between">
            <label
            htmlFor="password"
            className="text-[14px] leading-[18px] font-bold text-black"
            >
            Password
            </label>
            <Link
            to="/LupaPassword"
            className="text-body-2 font-primary font-bold text-primary-500 hover:underline"
            >
            Lupa Password
            </Link>
        </div>

        <Input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
        />
        </div>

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
        <Button variant="primary" className="w-full flex items-center justify-center">
          <Link to="/Beranda">
            Masuk
          </Link>
        </Button>

        {/* Link ke Login */}
        <p className="text-center text-body-2 font-primary leading-4.5 text-black mt-2">
          Belum punya akun?{' '}
          <Link to="/Register" className="text-primary-500 font-bold hover:underline">
            Daftar
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}