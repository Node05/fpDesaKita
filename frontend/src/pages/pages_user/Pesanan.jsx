import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import SidebarMenu from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import QrisPaymentModal from '../../components/ui/QrisPaymentModal';
import {
  cancelOrder,
  confirmOrderPayment,
  getAuthToken,
  getOrders,
  getPaymentStatus,
} from '../../services/api';
import { getRecentOrderCodes } from '../../services/payment';

const STATUS_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'pending', label: 'Belum Dibayar' },
  { id: 'verifying', label: 'Menunggu Verifikasi' },
  { id: 'paid', label: 'Berhasil' },
  { id: 'failed', label: 'Gagal / Dibatalkan' },
];

function getStatusMeta(status) {
  if (status === 'paid') {
    return {
      label: 'Lunas',
      textClass: 'text-tertiary-400',
      dotClass: 'bg-tertiary-300',
    };
  }
  if (status === 'verifying') {
    return {
      label: 'Menunggu Verifikasi',
      textClass: 'text-primary-400',
      dotClass: 'bg-primary-400',
    };
  }
  if (status === 'expired') {
    return {
      label: 'Kedaluwarsa',
      textClass: 'text-red-600',
      dotClass: 'bg-red-500',
    };
  }
  if (status === 'failed') {
    return {
      label: 'Gagal / Dibatalkan',
      textClass: 'text-red-600',
      dotClass: 'bg-red-500',
    };
  }
  return {
    label: 'Belum Dibayar',
    textClass: 'text-amber-600',
    dotClass: 'bg-amber-500',
  };
}

function formatDate(iso) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function Pesanan() {
  const isLoggedIn = Boolean(getAuthToken());
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [busyCode, setBusyCode] = useState('');
  const [activeQrisOrder, setActiveQrisOrder] = useState(null);
  const [confirmingPaid, setConfirmingPaid] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setError('');
      const recentCodes = getRecentOrderCodes();
      const data = await getOrders(recentCodes);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar pesanan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchOrders();
  }, [fetchOrders]);

  const counts = useMemo(() => {
    const c = { all: orders.length, pending: 0, verifying: 0, paid: 0, failed: 0 };
    for (const o of orders) {
      if (o.payment_status === 'paid') c.paid += 1;
      else if (o.payment_status === 'verifying') c.verifying += 1;
      else if (o.payment_status === 'failed' || o.payment_status === 'expired') c.failed += 1;
      else c.pending += 1;
    }
    return c;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return orders;
    if (activeTab === 'failed') {
      return orders.filter(
        (o) => o.payment_status === 'failed' || o.payment_status === 'expired'
      );
    }
    return orders.filter((o) => o.payment_status === activeTab);
  }, [orders, activeTab]);

  const updateOrderStatusLocal = (orderCode, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.order_code === orderCode ? { ...o, payment_status: nextStatus } : o
      )
    );
  };

  const handleCheckStatus = async (orderCode) => {
    setBusyCode(orderCode);
    try {
      const data = await getPaymentStatus(orderCode);
      if (data?.payment_status) {
        updateOrderStatusLocal(orderCode, data.payment_status);
      }
    } catch {
      // Abaikan error sementara
    } finally {
      setBusyCode('');
    }
  };

  const handleConfirmPaidFromModal = async () => {
    if (!activeQrisOrder?.order_code || confirmingPaid) return;
    try {
      setConfirmingPaid(true);
      const res = await confirmOrderPayment(activeQrisOrder.order_code);
      updateOrderStatusLocal(
        activeQrisOrder.order_code,
        res.payment_status || 'verifying'
      );
      setActiveQrisOrder(null);
    } catch {
      // Abaikan sementara
    } finally {
      setConfirmingPaid(false);
    }
  };

  const handleCancelOrder = async (orderCode) => {
    setBusyCode(orderCode);
    try {
      const data = await cancelOrder(orderCode);
      if (data?.payment_status) {
        updateOrderStatusLocal(orderCode, data.payment_status);
      }
    } catch {
      // Abaikan jika gagal sementara
    } finally {
      setBusyCode('');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100/70 font-primary text-neutral-500 flex flex-col">
      <Navbar isLoggedIn={isLoggedIn} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <SidebarMenu />

          <section className="flex-1 min-w-0 w-full">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-neutral-200">
              <div>
                <h1 className="text-2xl sm:text-heading-3 font-bold text-primary-500 tracking-tight">
                  Pesanan Saya
                </h1>
                <p className="mt-1 text-body-2 text-neutral-400">
                  Pantau tagihan QRIS yang belum dibayar, proses verifikasi DesaKita, dan riwayat transaksi Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchOrders}
                className="text-body-3 font-bold text-primary-400 hover:text-primary-500 hover:underline cursor-pointer"
              >
                Muat Ulang
              </button>
            </div>

            {/* Tab Filter Status */}
            <div className="mt-4 flex flex-wrap gap-1 border-b border-neutral-200">
              {STATUS_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const count = counts[tab.id] || 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2.5 text-body-2 font-semibold border-b-2 transition cursor-pointer ${
                      isActive
                        ? 'border-primary-400 text-primary-500'
                        : 'border-transparent text-neutral-400 hover:text-neutral-500'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`ml-1.5 text-body-3 ${
                        isActive ? 'text-primary-400 font-bold' : 'text-neutral-400'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-body-2 text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="mt-6 space-y-4">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-neutral-200 p-6 animate-pulse space-y-3"
                  >
                    <div className="h-4 w-48 bg-neutral-200 rounded" />
                    <div className="h-4 w-72 bg-neutral-200 rounded" />
                    <div className="h-9 w-36 bg-neutral-200 rounded" />
                  </div>
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="mt-8 bg-white rounded-2xl border border-neutral-200 p-10 text-center">
                <p className="text-body-1 font-bold text-neutral-500">
                  Belum ada pesanan di kategori ini
                </p>
                <p className="mt-1.5 text-body-2 text-neutral-400">
                  Pesanan yang Anda buat akan otomatis tercatat di sini lengkap dengan status pembayarannya.
                </p>
                <Link
                  to="/beranda"
                  className="mt-5 inline-flex items-center px-6 py-2.5 rounded-lg bg-primary-400 hover:bg-primary-500 text-white text-body-2 font-bold transition"
                >
                  Jelajahi Katalog
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredOrders.map((order) => {
                  const statusMeta = getStatusMeta(order.payment_status);
                  const isBusy = busyCode === order.order_code;
                  const items = Array.isArray(order.items) ? order.items : [];

                  return (
                    <article
                      key={order.order_code}
                      className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6"
                    >
                      {/* Header Kartu */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-200">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-3">
                          <span className="font-bold text-neutral-500">
                            {order.order_code}
                          </span>
                          <span className="text-neutral-300">•</span>
                          <span className="text-neutral-400">
                            {formatDate(order.created_at)}
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-2 text-body-3 font-bold">
                          <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
                          <span className={statusMeta.textClass}>{statusMeta.label}</span>
                        </div>
                      </div>

                      {/* Daftar Produk */}
                      <div className="py-4 space-y-2.5 border-b border-neutral-200">
                        {items.map((item, idx) => (
                          <div
                            key={`${order.order_code}-${idx}`}
                            className="flex items-start justify-between gap-4 text-body-2"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-neutral-500 truncate">
                                {item.product_name}
                              </p>
                              <p className="text-body-3 text-neutral-400">
                                {item.umkm_name} • {item.quantity} × Rp{' '}
                                {Number(item.price || 0).toLocaleString('id-ID')}
                              </p>
                            </div>
                            <p className="font-semibold text-neutral-500 shrink-0">
                              Rp {Number(item.subtotal || 0).toLocaleString('id-ID')}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Footer Kartu: Total & Aksi */}
                      <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-body-3 text-neutral-400">
                            Total Tagihan ({order.payment_method || 'QRIS DesaKita'})
                          </p>
                          <p className="text-lg font-extrabold text-primary-500">
                            Rp {Number(order.total_amount || 0).toLocaleString('id-ID')}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {order.payment_status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setActiveQrisOrder(order)}
                                disabled={isBusy}
                                className="px-4 py-2 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white text-body-3 font-bold transition cursor-pointer"
                              >
                                Bayar QRIS
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(order.order_code)}
                                disabled={isBusy}
                                className="px-3 py-2 text-body-3 font-semibold text-neutral-400 hover:text-red-600 transition cursor-pointer"
                              >
                                Batalkan
                              </button>
                            </>
                          )}

                          {order.payment_status === 'verifying' && (
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-body-3 text-neutral-400">
                                Dicek rutin setiap hari oleh tim DesaKita
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCheckStatus(order.order_code)}
                                disabled={isBusy}
                                className="px-4 py-2 rounded-lg border border-primary-400 text-primary-400 hover:bg-neutral-100 disabled:opacity-60 text-body-3 font-bold transition cursor-pointer"
                              >
                                {isBusy ? 'Mengecek...' : 'Cek Status'}
                              </button>
                            </div>
                          )}

                          {order.payment_status === 'paid' && (
                            <span className="text-body-3 font-semibold text-tertiary-400">
                              Dana aman di DesaKita • Pesanan diproses UMKM
                            </span>
                          )}

                          {(order.payment_status === 'failed' ||
                            order.payment_status === 'expired') && (
                            <Link
                              to="/beranda"
                              className="px-4 py-2 rounded-lg border border-neutral-300 text-neutral-500 hover:bg-neutral-100 text-body-3 font-bold transition"
                            >
                              Belanja Lagi
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <QrisPaymentModal
        isOpen={Boolean(activeQrisOrder)}
        order={activeQrisOrder}
        confirming={confirmingPaid}
        onConfirmPaid={handleConfirmPaidFromModal}
        onClose={() => setActiveQrisOrder(null)}
      />
    </div>
  );
}
