import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import QrisPaymentModal from '../../components/ui/QrisPaymentModal';
import batalPesananImg from '../../assets/batal-pesanan.png';
import {
  cancelOrder,
  confirmOrderReceived,
  getMyReviews,
  getOrders,
  getPaymentStatus,
  submitProductReview,
} from '../../services/api';
import { getRecentOrderCodes } from '../../services/payment';

const RECEIVED_ORDERS_KEY = 'desakita_received_orders';

function loadReceivedOrderCodes() {
  try {
    const raw = localStorage.getItem(RECEIVED_ORDERS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

const STATUS_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'pending', label: 'Belum Dibayar' },
  { id: 'paid', label: 'Berhasil' },
  { id: 'failed', label: 'Gagal / Dibatalkan' },
];

const CANCEL_REASONS = [
  'Ingin mengubah alamat atau detail pesanan',
  'Ingin mengganti produk atau jumlah',
  'Ongkos kirim terlalu mahal',
  'Menemukan harga lebih murah',
  'Berubah pikiran / tidak jadi membeli',
  'Kendala pembayaran QRIS',
  'Lainnya',
];

const FULFILLMENT_STEPS = [
  { key: 'perlu_diproses', label: 'Diproses Penjual' },
  { key: 'siap_kirim', label: 'Siap Kirim' },
  { key: 'dikirim', label: 'Dalam Pengiriman' },
  { key: 'selesai', label: 'Selesai' },
];

function getFulfillmentStepIndex(status) {
  const idx = FULFILLMENT_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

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
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [busyCode, setBusyCode] = useState('');
  const [activeQrisOrder, setActiveQrisOrder] = useState(null);
  const [checkingModal, setCheckingModal] = useState(false);
  const [modalNotice, setModalNotice] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [customCancelReason, setCustomCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Terima barang & Ulasan Produk
  const [receivedCodes, setReceivedCodes] = useState(() => loadReceivedOrderCodes());
  const [myReviewsByProduct, setMyReviewsByProduct] = useState({});
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadMyReviews = useCallback(async () => {
    try {
      const res = await getMyReviews();
      const map = {};
      for (const rev of res?.reviews || []) {
        map[Number(rev.productId)] = rev;
      }
      setMyReviewsByProduct(map);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadMyReviews();
  }, [loadMyReviews]);

  const handleMarkReceived = async (orderCode) => {
    setBusyCode(orderCode);
    try {
      await confirmOrderReceived(orderCode);
      setOrders((prev) =>
        prev.map((o) =>
          o.order_code === orderCode ? { ...o, fulfillment_status: 'selesai' } : o
        )
      );
      setReceivedCodes((prev) => {
        if (prev.includes(orderCode)) return prev;
        const next = [...prev, orderCode];
        localStorage.setItem(RECEIVED_ORDERS_KEY, JSON.stringify(next));
        return next;
      });
    } catch {
      // Fallback: tetap tampilkan error ringan jika gagal
    } finally {
      setBusyCode('');
    }
  };

  const openReviewModal = (item) => {
    const existing = myReviewsByProduct[Number(item.product_id)];
    setReviewTarget(item);
    setReviewRating(existing?.rating || 5);
    setReviewHover(0);
    setReviewComment(existing?.comment || '');
    setReviewError('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget?.product_id) return;
    setReviewSaving(true);
    setReviewError('');
    try {
      await submitProductReview(reviewTarget.product_id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      await loadMyReviews();
      setReviewTarget(null);
    } catch (err) {
      setReviewError(err.message || 'Gagal menyimpan ulasan.');
    } finally {
      setReviewSaving(false);
    }
  };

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
    const c = { all: orders.length, pending: 0, paid: 0, failed: 0 };
    for (const o of orders) {
      if (o.payment_status === 'paid') c.paid += 1;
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

  useEffect(() => {
    if (!activeQrisOrder?.order_code) return;
    const code = activeQrisOrder.order_code;
    const timer = setInterval(async () => {
      try {
        const data = await getPaymentStatus(code);
        if (data?.payment_status && data.payment_status !== 'pending') {
          updateOrderStatusLocal(code, data.payment_status);
          setActiveQrisOrder(null);
        }
      } catch {
        // Abaikan error polling sementara
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [activeQrisOrder]);

  const handleCheckStatusFromModal = async () => {
    if (!activeQrisOrder?.order_code || checkingModal) return;
    setCheckingModal(true);
    setModalNotice('');
    try {
      const data = await getPaymentStatus(activeQrisOrder.order_code);
      if (data?.payment_status && data.payment_status !== 'pending') {
        updateOrderStatusLocal(activeQrisOrder.order_code, data.payment_status);
        setActiveQrisOrder(null);
      } else {
        setModalNotice('Pembayaran belum diterima. Selesaikan scan QRIS di aplikasi Anda.');
      }
    } catch {
      setModalNotice('Gagal memeriksa status pembayaran. Coba lagi sebentar.');
    } finally {
      setCheckingModal(false);
    }
  };

  const openCancelModal = (order) => {
    setCancelTarget(order);
    setCancelReason('');
    setCustomCancelReason('');
  };

  const handleConfirmCancelOrder = async () => {
    if (!cancelTarget?.order_code || cancelling) return;
    const finalReason =
      cancelReason === 'Lainnya'
        ? customCancelReason.trim() || 'Lainnya'
        : cancelReason;
    if (!finalReason) return;

    setCancelling(true);
    setBusyCode(cancelTarget.order_code);
    try {
      const data = await cancelOrder(cancelTarget.order_code, finalReason);
      if (data?.payment_status) {
        setOrders((prev) =>
          prev.map((o) =>
            o.order_code === cancelTarget.order_code
              ? {
                  ...o,
                  payment_status: data.payment_status,
                  cancel_reason: data.cancel_reason || finalReason,
                }
              : o
          )
        );
      }
      setCancelTarget(null);
    } catch {
      // Abaikan jika gagal sementara
    } finally {
      setCancelling(false);
      setBusyCode('');
    }
  };

  return (
    <UserLayout>
      <section className="font-primary text-neutral-500 pb-10">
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

                      {/* Progres Pengiriman Real-Time dari Penjual */}
                      {order.payment_status === 'paid' && (() => {
                        const currentStep = getFulfillmentStepIndex(
                          receivedCodes.includes(order.order_code)
                            ? 'selesai'
                            : order.fulfillment_status || 'perlu_diproses'
                        );
                        return (
                          <div className="py-3.5 border-b border-neutral-100">
                            <div className="grid grid-cols-4 gap-2">
                              {FULFILLMENT_STEPS.map((step, i) => {
                                const done = i <= currentStep;
                                return (
                                  <div key={step.key} className="flex flex-col gap-1.5">
                                    <div
                                      className={`h-1.5 w-full rounded-full transition-colors ${
                                        done ? 'bg-primary-400' : 'bg-neutral-200'
                                      }`}
                                    />
                                    <span
                                      className={`text-[11px] leading-tight ${
                                        done
                                          ? 'font-semibold text-primary-500'
                                          : 'text-neutral-400'
                                      }`}
                                    >
                                      {step.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Daftar Produk */}
                      <div className="py-4 space-y-3 border-b border-neutral-200">
                        {items.map((item, idx) => {
                          const existingReview =
                            item.product_id &&
                            myReviewsByProduct[Number(item.product_id)];
                          const isOrderReceived =
                            order.payment_status === 'paid' &&
                            (order.fulfillment_status === 'selesai' ||
                              receivedCodes.includes(order.order_code) ||
                              Boolean(existingReview));

                          return (
                            <div
                              key={`${order.order_code}-${idx}`}
                              className="flex flex-wrap items-center justify-between gap-3 text-body-2"
                            >
                              <div className="min-w-0 flex-1">
                                {item.product_slug ? (
                                  <Link
                                    to={`/produk/${item.product_slug}`}
                                    className="block font-semibold text-neutral-500 hover:text-primary-500 hover:underline truncate"
                                  >
                                    {item.product_name}
                                  </Link>
                                ) : (
                                  <p className="font-semibold text-neutral-500 truncate">
                                    {item.product_name}
                                  </p>
                                )}
                                <p className="text-body-3 text-neutral-400">
                                  {item.umkm_name} • {item.quantity} × Rp{' '}
                                  {Number(item.price || 0).toLocaleString('id-ID')}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <p className="font-semibold text-neutral-500">
                                  Rp {Number(item.subtotal || 0).toLocaleString('id-ID')}
                                </p>
                                {isOrderReceived && item.product_id && (
                                  <button
                                    type="button"
                                    onClick={() => openReviewModal(item)}
                                    className="cursor-pointer rounded-lg border border-primary-300 bg-primary-100/20 px-3 py-1 text-[12px] font-semibold text-primary-500 transition hover:bg-primary-400 hover:text-white"
                                  >
                                    {existingReview
                                      ? `Ubah Ulasan (★ ${existingReview.rating})`
                                      : 'Beri Ulasan'}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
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
                                onClick={() =>
                                  navigate(`/bayar/${encodeURIComponent(order.order_code)}`, {
                                    state: { order },
                                  })
                                }
                                disabled={isBusy}
                                className="px-4 py-2 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white text-body-3 font-bold transition cursor-pointer"
                              >
                                Bayar QRIS
                              </button>
                              <button
                                type="button"
                                onClick={() => openCancelModal(order)}
                                disabled={isBusy}
                                className="px-3 py-2 text-body-3 font-semibold text-neutral-400 hover:text-red-600 transition cursor-pointer"
                              >
                                Batalkan
                              </button>
                            </>
                          )}

                          {order.payment_status === 'paid' && (
                            <div className="flex flex-wrap items-center gap-3">
                              {order.fulfillment_status === 'selesai' ||
                              receivedCodes.includes(order.order_code) ? (
                                <span className="text-body-3 font-semibold text-emerald-600">
                                  Pesanan diterima • Silakan beri ulasan pada produk di atas
                                </span>
                              ) : (
                                <>
                                  <span className="text-body-3 font-medium text-neutral-400">
                                    Dana aman di Escrow DesaKita
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleMarkReceived(order.order_code)}
                                    className="cursor-pointer rounded-lg bg-primary-400 px-4 py-2 text-body-3 font-bold text-white transition hover:bg-primary-500 disabled:opacity-60"
                                  >
                                    {isBusy ? 'Menyimpan...' : 'Pesanan Diterima'}
                                  </button>
                                </>
                              )}
                            </div>
                          )}

                          {(order.payment_status === 'failed' ||
                            order.payment_status === 'expired') && (
                            <div className="flex flex-wrap items-center gap-3">
                              {order.cancel_reason && (
                                <span className="text-body-3 text-neutral-400">
                                  Alasan: {order.cancel_reason}
                                </span>
                              )}
                              <Link
                                to="/beranda"
                                className="px-4 py-2 rounded-lg border border-neutral-300 text-neutral-500 hover:bg-neutral-100 text-body-3 font-bold transition"
                              >
                                Belanja Lagi
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
      </section>

      <QrisPaymentModal
        isOpen={Boolean(activeQrisOrder)}
        order={activeQrisOrder}
        checking={checkingModal}
        statusNotice={modalNotice}
        onCheckStatus={handleCheckStatusFromModal}
        onClose={() => {
          setModalNotice('');
          setActiveQrisOrder(null);
        }}
      />

      {/* Modal Tulis / Ubah Ulasan Produk */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-body-1 font-bold text-primary-500">
                Ulasan Produk
              </h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="cursor-pointer text-lg leading-none text-neutral-400 hover:text-neutral-600"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
              <div className="rounded-xl border border-neutral-200 bg-neutral-100/60 px-3.5 py-2.5">
                <p className="text-body-2 font-bold text-primary-500 truncate">
                  {reviewTarget.product_name}
                </p>
                <p className="text-body-3 text-neutral-400 truncate">
                  {reviewTarget.umkm_name}
                </p>
              </div>

              {reviewError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-body-3 text-red-700">
                  {reviewError}
                </p>
              )}

              <div>
                <p className="mb-1.5 text-body-3 font-semibold text-neutral-500">
                  Beri Penilaian
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setReviewHover(star)}
                      onMouseLeave={() => setReviewHover(0)}
                      onClick={() => setReviewRating(star)}
                      aria-label={`Beri ${star} bintang`}
                      className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                    >
                      <svg
                        className={`h-7 w-7 ${
                          star <= (reviewHover || reviewRating)
                            ? 'text-amber-400'
                            : 'text-neutral-200'
                        }`}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 0 0-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 0 0-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
                      </svg>
                    </button>
                  ))}
                  <span className="ml-2 text-body-3 font-semibold text-neutral-400">
                    {reviewHover || reviewRating}/5
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-body-3 font-semibold text-neutral-500">
                  Komentar Ulasan
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Bagaimana kualitas produk, kemasan, dan pengirimannya?"
                  className="w-full resize-none rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-body-3 text-neutral-500 outline-none focus:border-primary-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={reviewSaving}
                  onClick={() => setReviewTarget(null)}
                  className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2 text-body-3 font-semibold text-neutral-500 hover:bg-neutral-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={reviewSaving}
                  className="cursor-pointer rounded-xl bg-primary-400 px-5 py-2 text-body-3 font-bold text-white hover:bg-primary-500 disabled:opacity-50"
                >
                  {reviewSaving ? 'Menyimpan...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Pembatalan Pesanan */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary-500/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi pembatalan pesanan"
          onClick={() => !cancelling && setCancelTarget(null)}
        >
          <div
            className="w-full max-w-[480px] rounded-2xl border border-neutral-200 bg-white shadow-2xl overflow-hidden font-primary"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-1">
              <h3 className="text-body-2 font-bold text-primary-500">
                Batalkan pesanan?
              </h3>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                aria-label="Tutup dialog"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-primary-500 hover:bg-neutral-100 transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="px-6 pt-2 pb-6">
              <div className="text-center">
                <img
                  src={batalPesananImg}
                  alt="Batalkan pesanan"
                  className="mx-auto h-28 w-28 object-contain select-none"
                />

                <h4 className="mt-2 text-lg font-bold text-primary-500">
                  Yakin ingin membatalkan?
                </h4>
                <p className="mt-1.5 text-body-3 text-neutral-400 leading-relaxed">
                  Pesanan{' '}
                  <span className="font-semibold text-neutral-500">
                    #{cancelTarget.order_code}
                  </span>{' '}
                  akan dibatalkan. Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>

              {/* Pilihan Alasan Pembatalan */}
              <div className="mt-5 text-left">
                <label className="mb-1.5 block text-body-3 font-semibold text-primary-500">
                  Alasan pembatalan
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full h-11 rounded-xl border border-neutral-300 bg-white px-3.5 text-body-2 text-neutral-500 outline-none focus:border-primary-400 transition"
                >
                  <option value="">Pilih alasan pembatalan</option>
                  {CANCEL_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                {cancelReason === 'Lainnya' && (
                  <input
                    type="text"
                    maxLength={160}
                    value={customCancelReason}
                    onChange={(e) => setCustomCancelReason(e.target.value)}
                    placeholder="Tuliskan alasan pembatalan..."
                    className="mt-2.5 w-full h-10 rounded-xl border border-neutral-300 bg-white px-3.5 text-body-2 text-neutral-500 outline-none focus:border-primary-400 transition"
                  />
                )}
              </div>

              {/* Tombol Aksi */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setCancelTarget(null)}
                  className="h-11 rounded-xl border border-neutral-200 bg-white font-bold text-body-2 text-primary-500 hover:bg-neutral-100 transition cursor-pointer"
                >
                  Tidak jadi
                </button>
                <button
                  type="button"
                  disabled={
                    cancelling ||
                    !cancelReason ||
                    (cancelReason === 'Lainnya' && !customCancelReason.trim())
                  }
                  onClick={handleConfirmCancelOrder}
                  className="h-11 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-body-2 text-white transition cursor-pointer"
                >
                  {cancelling ? 'Membatalkan...' : 'Batalkan pesanan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
