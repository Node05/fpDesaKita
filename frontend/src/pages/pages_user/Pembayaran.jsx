import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { getAuthToken, getStoredUser } from '../../services/api';
import { clearCheckedOutItems, getCartItems } from '../../services/cart';

const defaultProductImage =
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=300&q=80';

const shippingOptions = [
  {
    id: 'reguler',
    name: 'Kurir Desa / Reguler',
    estimate: 'Estimasi tiba 2–3 hari',
    description: 'Pengiriman standar menjangkau seluruh wilayah desa dan kota.',
    price: 15000,
  },
  {
    id: 'cepat',
    name: 'Pengiriman Cepat / Kargo',
    estimate: 'Estimasi tiba 1–2 hari',
    description: 'Prioritas untuk produk segar dan muatan paket besar.',
    price: 30000,
  },
];

const vaBanks = ['BRI', 'Mandiri', 'BCA', 'BNI'];

const paymentMethods = [
  {
    id: 'va',
    name: 'Transfer Virtual Account (VA)',
    description: 'Verifikasi otomatis melalui bank BRI, Mandiri, BCA, atau BNI.',
  },
  {
    id: 'qris',
    name: 'QRIS',
    description: 'Scan satu kode QR dari aplikasi m-banking atau e-wallet mana saja.',
  },
  {
    id: 'cod',
    name: 'Bayar Tunai / Agen BUMDes',
    description: 'Bayar langsung saat paket diterima atau melalui agen BUMDes terdekat.',
  },
];

export default function Pembayaran() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();

  const [cartItems] = useState(() => {
    const all = getCartItems();
    const selected = all.filter((item) => item.selected !== false);
    return selected.length > 0 ? selected : all;
  });

  const [address, setAddress] = useState({
    recipient: storedUser?.name || 'Rahmat Hidayat',
    phone: '0812-3456-7890',
    street: 'Jl. Merpati Putih No. 14, RT 03 / RW 02, Desa Sukamaju',
    city: 'Tulungagung, Jawa Timur 66211',
    note: 'Pagar hitam depan warung Bu Siti',
  });
  const [editingAddress, setEditingAddress] = useState(false);

  const [selectedShipping, setSelectedShipping] = useState('reguler');
  const [selectedPayment, setSelectedPayment] = useState('va');
  const [selectedBank, setSelectedBank] = useState('BRI');

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');

  const [orderResult, setOrderResult] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [cartItems]
  );

  const totalQty = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0),
    [cartItems]
  );

  const shippingCost =
    shippingOptions.find((opt) => opt.id === selectedShipping)?.price || 0;

  const discount = appliedVoucher ? appliedVoucher.amount : 0;
  const grandTotal = Math.max(0, subtotal + shippingCost - discount);

  const handleApplyVoucher = (e) => {
    e.preventDefault();
    setVoucherError('');
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;

    if (code === 'DESAKITA' || code === 'DESABERKAH15K') {
      setAppliedVoucher({ code, amount: 15000 });
      setVoucherInput('');
    } else {
      setVoucherError('Kode voucher tidak ditemukan. Coba gunakan DESAKITA.');
    }
  };

  const handlePayNow = () => {
    if (cartItems.length === 0) return;

    const orderCode = `DK-${Date.now().toString().slice(-6)}`;
    const methodLabel =
      selectedPayment === 'va'
        ? `Virtual Account ${selectedBank}`
        : paymentMethods.find((m) => m.id === selectedPayment)?.name;

    clearCheckedOutItems();
    setOrderResult({
      orderCode,
      methodLabel,
      grandTotal,
      recipient: address.recipient,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLoggedIn = Boolean(getAuthToken());

  return (
    <div className="min-h-screen bg-neutral-100/70 font-primary text-neutral-500 flex flex-col">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {/* Bar Atas: Kembali + Judul */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-neutral-200">
          <div>
            <button
              type="button"
              onClick={() => navigate('/keranjang')}
              className="inline-flex items-center gap-2 text-body-2 font-semibold text-neutral-400 hover:text-primary-400 transition cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                />
              </svg>
              <span>Kembali ke Keranjang</span>
            </button>
            <h1 className="mt-2 text-2xl sm:text-heading-3 font-bold text-primary-500 tracking-tight">
              Pembayaran
            </h1>
          </div>
        </div>

        {/* Tampilan Konfirmasi Berhasil */}
        {orderResult ? (
          <div className="mt-10 max-w-xl mx-auto bg-white rounded-2xl border border-neutral-200 p-7 sm:p-9 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-tertiary-100/60 text-tertiary-400 flex items-center justify-center">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-primary-500">
              Pesanan Berhasil Dibuat
            </h2>
            <p className="mt-2 text-body-2 text-neutral-400">
              Terima kasih, {orderResult.recipient}. Pesanan Anda telah dicatat dan
              siap diproses oleh UMKM terkait.
            </p>

            <div className="mt-6 py-4 border-y border-neutral-200 text-left space-y-2 text-body-2">
              <div className="flex justify-between">
                <span className="text-neutral-400">Kode Pesanan</span>
                <span className="font-bold text-neutral-500">{orderResult.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Metode Pembayaran</span>
                <span className="font-semibold text-neutral-500">{orderResult.methodLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Total Tagihan</span>
                <span className="font-extrabold text-primary-500">
                  Rp {orderResult.grandTotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/beranda"
                className="px-6 py-2.5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-2 font-bold transition"
              >
                Kembali Belanja
              </Link>
              <Link
                to="/toko"
                className="px-6 py-2.5 rounded-lg border border-neutral-200 hover:border-primary-400 text-neutral-500 hover:text-primary-400 text-body-2 font-semibold transition"
              >
                Lihat Daftar Toko
              </Link>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="mt-10 max-w-md mx-auto bg-white rounded-2xl border border-neutral-200 p-8 text-center">
            <p className="text-body-1 font-bold text-neutral-500">
              Belum ada produk yang dipilih untuk dibayar
            </p>
            <p className="mt-2 text-body-2 text-neutral-400">
              Tambahkan produk ke keranjang terlebih dahulu sebelum melanjutkan ke pembayaran.
            </p>
            <Link
              to="/beranda"
              className="mt-5 inline-flex items-center px-6 py-2.5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-2 font-bold transition"
            >
              Jelajahi Katalog
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* KOLOM KIRI (8 cols): Alamat, Produk, Pengiriman, Pembayaran */}
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Alamat Pengiriman */}
              <section className="bg-white rounded-2xl border border-neutral-200 p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200">
                  <div>
                    <h2 className="text-body-1 font-bold text-primary-500">
                      Alamat Pengiriman
                    </h2>
                    <p className="text-body-3 text-neutral-400 mt-0.5">
                      Pastikan alamat dan nomor penerima aktif untuk memudahkan kurir.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingAddress((prev) => !prev)}
                    className="text-body-3 font-bold text-primary-400 hover:text-primary-500 hover:underline cursor-pointer shrink-0"
                  >
                    {editingAddress ? 'Simpan' : 'Ubah Alamat'}
                  </button>
                </div>

                {editingAddress ? (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-body-2">
                    <div>
                      <label className="block text-body-3 font-semibold text-neutral-500 mb-1">
                        Nama Penerima
                      </label>
                      <input
                        type="text"
                        value={address.recipient}
                        onChange={(e) =>
                          setAddress({ ...address, recipient: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-neutral-200 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-body-3 font-semibold text-neutral-500 mb-1">
                        Nomor Telepon
                      </label>
                      <input
                        type="text"
                        value={address.phone}
                        onChange={(e) =>
                          setAddress({ ...address, phone: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-neutral-200 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-body-3 font-semibold text-neutral-500 mb-1">
                        Alamat Lengkap
                      </label>
                      <input
                        type="text"
                        value={address.street}
                        onChange={(e) =>
                          setAddress({ ...address, street: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-neutral-200 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-body-3 font-semibold text-neutral-500 mb-1">
                        Kota / Kabupaten & Kode Pos
                      </label>
                      <input
                        type="text"
                        value={address.city}
                        onChange={(e) =>
                          setAddress({ ...address, city: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-neutral-200 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-body-3 font-semibold text-neutral-500 mb-1">
                        Patokan (Opsional)
                      </label>
                      <input
                        type="text"
                        value={address.note}
                        onChange={(e) =>
                          setAddress({ ...address, note: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-neutral-200 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 text-body-2 leading-relaxed">
                    <p className="font-bold text-neutral-500">
                      {address.recipient}{' '}
                      <span className="font-normal text-neutral-400">
                        • {address.phone}
                      </span>
                    </p>
                    <p className="mt-1 text-neutral-400">{address.street}</p>
                    <p className="text-neutral-400">
                      {address.city}
                      {address.note ? ` (${address.note})` : ''}
                    </p>
                  </div>
                )}
              </section>

              {/* 2. Rincian Pesanan */}
              <section className="bg-white rounded-2xl border border-neutral-200 p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200">
                  <h2 className="text-body-1 font-bold text-primary-500">
                    Rincian Pesanan
                  </h2>
                  <span className="text-body-3 font-semibold text-neutral-400">
                    {totalQty} barang
                  </span>
                </div>

                <div className="divide-y divide-neutral-200">
                  {cartItems.map((item) => {
                    const lineTotal = Number(item.price || 0) * Number(item.quantity || 1);
                    return (
                      <div
                        key={item.id}
                        className="py-4 first:pt-4 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.image || defaultProductImage}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover border border-neutral-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-body-3 font-semibold text-tertiary-300 truncate">
                              {item.umkm_name}
                            </p>
                            <p className="text-body-2 font-bold text-neutral-500 truncate">
                              {item.name}
                            </p>
                            <p className="text-body-3 text-neutral-400 mt-0.5">
                              {item.quantity} × Rp{' '}
                              {Number(item.price || 0).toLocaleString('id-ID')} /{' '}
                              {item.unit || 'pcs'}
                            </p>
                          </div>
                        </div>

                        <p className="text-body-2 font-bold text-neutral-500 shrink-0">
                          Rp {lineTotal.toLocaleString('id-ID')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 3. Pilihan Pengiriman */}
              <section className="bg-white rounded-2xl border border-neutral-200 p-6">
                <div className="pb-4 border-b border-neutral-200">
                  <h2 className="text-body-1 font-bold text-primary-500">
                    Pengiriman
                  </h2>
                  <p className="text-body-3 text-neutral-400 mt-0.5">
                    Pilih layanan pengiriman sesuai kebutuhan pesanan Anda.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {shippingOptions.map((option) => {
                    const active = selectedShipping === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSelectedShipping(option.id)}
                        className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'border-primary-400 bg-primary-100/15'
                            : 'border-neutral-200 hover:border-neutral-300 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                active ? 'border-primary-400' : 'border-neutral-300'
                              }`}
                            >
                              {active && (
                                <span className="w-2 h-2 rounded-full bg-primary-400" />
                              )}
                            </span>
                            <span className="text-body-2 font-bold text-neutral-500">
                              {option.name}
                            </span>
                          </div>
                          <span className="text-body-2 font-bold text-primary-500 shrink-0">
                            Rp {option.price.toLocaleString('id-ID')}
                          </span>
                        </div>

                        <p className="mt-2 text-body-3 text-neutral-400 leading-relaxed">
                          {option.description}
                        </p>
                        <p className="mt-1.5 text-body-3 font-semibold text-tertiary-300">
                          {option.estimate}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. Metode Pembayaran */}
              <section className="bg-white rounded-2xl border border-neutral-200 p-6">
                <div className="pb-4 border-b border-neutral-200">
                  <h2 className="text-body-1 font-bold text-primary-500">
                    Metode Pembayaran
                  </h2>
                  <p className="text-body-3 text-neutral-400 mt-0.5">
                    Pilih metode pembayaran yang paling nyaman untuk Anda.
                  </p>
                </div>

                <div className="mt-4 space-y-3">
                  {paymentMethods.map((method) => {
                    const active = selectedPayment === method.id;
                    return (
                      <div
                        key={method.id}
                        className={`rounded-xl border transition ${
                          active
                            ? 'border-primary-400 bg-primary-100/15'
                            : 'border-neutral-200 hover:border-neutral-300 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedPayment(method.id)}
                          className="w-full p-4 flex items-start gap-3 text-left cursor-pointer"
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              active ? 'border-primary-400' : 'border-neutral-300'
                            }`}
                          >
                            {active && (
                              <span className="w-2 h-2 rounded-full bg-primary-400" />
                            )}
                          </span>
                          <div>
                            <p className="text-body-2 font-bold text-neutral-500">
                              {method.name}
                            </p>
                            <p className="text-body-3 text-neutral-400 mt-0.5">
                              {method.description}
                            </p>
                          </div>
                        </button>

                        {method.id === 'va' && active && (
                          <div className="px-4 pb-4 pt-1 pl-11 grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {vaBanks.map((bank) => {
                              const bankActive = selectedBank === bank;
                              return (
                                <button
                                  key={bank}
                                  type="button"
                                  onClick={() => setSelectedBank(bank)}
                                  className={`h-9 rounded-lg border text-body-3 font-bold transition cursor-pointer ${
                                    bankActive
                                      ? 'border-primary-400 bg-primary-400 text-white'
                                      : 'border-neutral-200 bg-white text-neutral-500 hover:border-primary-300'
                                  }`}
                                >
                                  {bank}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* KOLOM KANAN STICKY (4 cols): Ringkasan Pembayaran */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-neutral-200 p-6">
              <h2 className="text-body-1 font-bold text-primary-500 pb-4 border-b border-neutral-200">
                Ringkasan Pembayaran
              </h2>

              {/* Input Voucher */}
              <form onSubmit={handleApplyVoucher} className="mt-4">
                <label className="block text-body-3 font-semibold text-neutral-500 mb-1.5">
                  Kode Voucher (opsional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => {
                      setVoucherInput(e.target.value);
                      if (voucherError) setVoucherError('');
                    }}
                    placeholder="Contoh: DESAKITA"
                    className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-neutral-200 text-body-3 font-primary focus:outline-none focus:border-primary-400"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg border border-primary-400 text-primary-400 hover:bg-neutral-100 text-body-3 font-bold transition cursor-pointer shrink-0"
                  >
                    Pakai
                  </button>
                </div>
                {voucherError && (
                  <p className="mt-1.5 text-body-3 text-red-600">{voucherError}</p>
                )}
                {appliedVoucher && (
                  <div className="mt-2 flex items-center justify-between text-body-3 text-tertiary-400">
                    <span className="font-semibold">
                      Voucher {appliedVoucher.code} aktif
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedVoucher(null)}
                      className="text-neutral-400 hover:text-red-600 underline cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </form>

              {/* Rincian Angka */}
              <div className="mt-5 pt-4 border-t border-neutral-200 space-y-2.5 text-body-2">
                <div className="flex justify-between text-neutral-400">
                  <span>Total Harga ({totalQty} barang)</span>
                  <span className="font-semibold text-neutral-500">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="flex justify-between text-neutral-400">
                  <span>Ongkos Kirim</span>
                  <span className="font-semibold text-neutral-500">
                    Rp {shippingCost.toLocaleString('id-ID')}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-tertiary-300">
                    <span>Potongan Voucher</span>
                    <span className="font-semibold">
                      - Rp {discount.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-neutral-400">
                  <span>Biaya Layanan Escrow</span>
                  <span className="font-semibold text-tertiary-300">Gratis</span>
                </div>
              </div>

              {/* Total Tagihan */}
              <div className="mt-5 pt-4 border-t border-neutral-200 flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-body-2 font-bold text-neutral-500">
                    Total Tagihan
                  </p>
                  <p className="text-body-3 text-neutral-400">Sudah termasuk PPN</p>
                </div>
                <p className="text-2xl font-extrabold text-primary-500">
                  Rp {grandTotal.toLocaleString('id-ID')}
                </p>
              </div>

              <button
                type="button"
                onClick={handlePayNow}
                className="mt-6 w-full h-11 rounded-lg bg-primary-400 hover:bg-primary-500 text-white font-primary font-bold text-body-2 transition cursor-pointer"
              >
                Bayar Sekarang
              </button>

              <p className="mt-4 text-body-3 text-neutral-400 leading-relaxed">
                Dana pembayaran disimpan aman melalui sistem Escrow DesaKita dan
                diteruskan ke penjual setelah pesanan diterima.
              </p>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
