import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';
import logoQris from '../../assets/icons/Logo_QRIS.svg.webp';
import logoDana from '../../assets/icons/Logo_dana_blue.svg.webp';
import logoOvo from '../../assets/icons/Logo_ovo_purple.svg.webp';
import logoShopeePay from '../../assets/icons/shopee-pay-logo.png';
import { getPaymentStatus } from '../../services/api';

function formatCountdown(secondsLeft) {
  const safe = Math.max(0, secondsLeft);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CheckoutQris() {
  const { orderCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialOrder = location.state?.order || null;
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  const resolvedCode = order?.orderCode || order?.order_code || orderCode || '';
  const totalAmount = Number(order?.grandTotal ?? order?.total_amount ?? 0);
  const qrisUrl = order?.qrisUrl || order?.qris_url || '';
  const paymentStatus = order?.paymentStatus || order?.payment_status || 'pending';

  const syncStatus = useCallback(
    async (manual = false) => {
      if (!orderCode) return;
      if (manual) {
        setChecking(true);
        setNotice('');
      }
      try {
        const data = await getPaymentStatus(orderCode);
        setOrder((prev) => ({
          ...(prev || {}),
          ...data,
          orderCode: data.order_code,
          grandTotal: Number(data.total_amount ?? prev?.grandTotal ?? 0),
          qrisUrl: data.qris_url || prev?.qrisUrl || '',
          paymentStatus: data.payment_status,
          createdAt: data.created_at || prev?.createdAt,
        }));
        if (manual && data.payment_status === 'pending') {
          setNotice('Pembayaran belum diterima. Selesaikan scan QRIS di aplikasi Anda.');
        }
      } catch (err) {
        if (!order) {
          setError(err.message || 'Gagal memuat data pembayaran.');
        } else if (manual) {
          setNotice('Gagal memeriksa status pembayaran. Coba lagi sebentar.');
        }
      } finally {
        setLoading(false);
        if (manual) setChecking(false);
      }
    },
    [orderCode, order]
  );

  // Initial fetch jika halaman di-refresh / dibuka langsung lewat URL
  useEffect(() => {
    if (!initialOrder) {
      syncStatus(false);
    }
  }, [initialOrder, syncStatus]);

  // Auto-polling status setiap 3 detik saat masih pending
  useEffect(() => {
    if (!orderCode || paymentStatus !== 'pending') return;
    const timer = setInterval(() => {
      syncStatus(false);
    }, 3000);
    return () => clearInterval(timer);
  }, [orderCode, paymentStatus, syncStatus]);

  // Countdown timer 15 menit dari created_at
  useEffect(() => {
    if (!order || paymentStatus !== 'pending') return;
    const computeRemaining = () => {
      if (order.expiresAt) {
        return Math.max(
          0,
          Math.floor((new Date(order.expiresAt).getTime() - Date.now()) / 1000)
        );
      }
      if (order.createdAt || order.created_at) {
        const createdMs = new Date(order.createdAt || order.created_at).getTime();
        return Math.max(0, Math.floor((createdMs + 15 * 60 * 1000 - Date.now()) / 1000));
      }
      return 15 * 60;
    };

    setSecondsLeft(computeRemaining());
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [order, paymentStatus]);

  const handleCopyAmount = async () => {
    try {
      await navigator.clipboard.writeText(String(totalAmount));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Abaikan
    }
  };

  const handleDownloadQr = () => {
    if (qrisUrl) {
      window.open(qrisUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] font-primary text-neutral-500 flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Dekorasi garis halus latar belakang (subtle non-AI) */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.35]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-120 680 C 260 540, 520 760, 920 610 C 1180 510, 1340 420, 1560 470"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        <path
          d="M-120 720 C 280 580, 540 800, 940 650 C 1200 550, 1360 460, 1560 510"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        <path
          d="M-120 220 C 240 120, 520 310, 880 180 C 1140 90, 1340 160, 1560 120"
          stroke="#E2E8F0"
          strokeWidth="1"
        />
      </svg>

      {/* Kartu Checkout Utama */}
      <div className="relative z-10 w-full max-w-[440px] rounded-2xl border border-neutral-200 bg-white shadow-[0_12px_40px_-16px_rgba(0,38,89,0.14)] overflow-hidden">
        {/* Header Kartu */}
        <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100/75 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <img
              src={logoDesaKita}
              alt="DesaKita"
              className="h-6 w-auto object-contain"
            />
            <span className="h-4 w-px bg-neutral-300" />
            <span className="text-body-3 font-bold text-primary-500">
              Pembayaran
            </span>
          </div>

          {paymentStatus === 'pending' ? (
            <span
              className={`rounded-md border px-2.5 py-0.5 text-[12px] font-bold tabular-nums ${
                secondsLeft <= 180
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-neutral-200 bg-white text-primary-500'
              }`}
            >
              {secondsLeft > 0 ? formatCountdown(secondsLeft) : 'Habis'}
            </span>
          ) : (
            <span className="text-[12px] font-semibold text-neutral-400">
              #{resolvedCode}
            </span>
          )}
        </div>

        {/* Body */}
        {loading ? (
          <div className="px-6 py-16 text-center text-body-3 text-neutral-400">
            Memuat detail pembayaran...
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center">
            <p className="text-body-2 font-semibold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/pesanan')}
              className="mt-5 cursor-pointer rounded-xl bg-primary-400 px-5 py-2.5 text-body-3 font-bold text-white hover:bg-primary-500"
            >
              Kembali ke Pesanan
            </button>
          </div>
        ) : paymentStatus === 'paid' ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <h1 className="mt-4 text-xl font-bold text-primary-500">
              Pembayaran Berhasil
            </h1>
            <p className="mt-1.5 text-body-3 text-neutral-400">
              Transaksi <span className="font-semibold text-neutral-500">#{resolvedCode}</span> telah terverifikasi otomatis dan siap diproses UMKM.
            </p>
            <p className="mt-4 text-2xl font-extrabold text-primary-500 tabular-nums">
              Rp {totalAmount.toLocaleString('id-ID')}
            </p>
            <div className="mt-7 flex flex-col gap-2.5">
              <Link
                to="/pesanan"
                className="flex h-11 w-full items-center justify-center rounded-xl bg-primary-400 text-body-2 font-bold text-white transition hover:bg-primary-500"
              >
                Lihat Pesanan Saya
              </Link>
              <Link
                to="/beranda"
                className="flex h-11 w-full items-center justify-center rounded-xl border border-neutral-200 text-body-2 font-semibold text-neutral-500 transition hover:bg-neutral-100"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : paymentStatus === 'failed' || paymentStatus === 'expired' ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="mt-4 text-xl font-bold text-primary-500">
              {paymentStatus === 'expired' ? 'Waktu Pembayaran Habis' : 'Pembayaran Dibatalkan'}
            </h1>
            <p className="mt-1.5 text-body-3 text-neutral-400">
              Pesanan <span className="font-semibold text-neutral-500">#{resolvedCode}</span> tidak dapat dilanjutkan.
            </p>
            <div className="mt-7 flex flex-col gap-2.5">
              <Link
                to="/beranda"
                className="flex h-11 w-full items-center justify-center rounded-xl bg-primary-400 text-body-2 font-bold text-white transition hover:bg-primary-500"
              >
                Belanja Lagi
              </Link>
              <Link
                to="/pesanan"
                className="flex h-11 w-full items-center justify-center rounded-xl border border-neutral-200 text-body-2 font-semibold text-neutral-500 transition hover:bg-neutral-100"
              >
                Lihat Pesanan Saya
              </Link>
            </div>
          </div>
        ) : (
          <div className="px-6 py-6 text-center">
            <h1 className="mx-auto max-w-[290px] text-[15px] font-bold leading-snug text-primary-500">
              Scan kode QR di bawah dengan aplikasi pembayaran Anda
            </h1>

            <div className="mt-3">
              <p className="text-[12px] text-neutral-400">Total Pembayaran</p>
              <div className="mt-0.5 flex items-center justify-center gap-2">
                <p className="text-xl font-extrabold text-primary-500 tabular-nums">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </p>
                <button
                  type="button"
                  onClick={handleCopyAmount}
                  className="cursor-pointer text-[11px] font-semibold text-primary-400 hover:underline"
                >
                  {copied ? 'Tersalin' : 'Salin'}
                </button>
              </div>
              <p className="mt-0.5 text-[11px] text-neutral-400">
                Kode Pesanan: <span className="font-semibold text-neutral-500">{resolvedCode}</span>
              </p>
            </div>

            {/* Kartu QR */}
            <div className="mx-auto mt-5 w-fit rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
              {qrisUrl ? (
                <img
                  src={qrisUrl}
                  alt="Kode QRIS DesaKita"
                  className="h-56 w-56 object-contain"
                />
              ) : (
                <div className="flex h-56 w-56 items-center justify-center rounded-lg bg-neutral-100 text-body-3 text-neutral-400">
                  QRIS tidak tersedia
                </div>
              )}

              {qrisUrl && (
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 text-[12px] font-semibold text-neutral-500 transition hover:text-primary-400"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                  <span>Unduh QR</span>
                </button>
              )}
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-400">
                <span>Didukung oleh</span>
                <img
                  src={logoQris}
                  alt="QRIS"
                  className="h-4 w-auto object-contain"
                />
              </div>
              <p className="text-[11px] text-neutral-400">
                Dapat dibayar melalui aplikasi pembayaran:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-0.5">
                <img src={logoDana} alt="DANA" className="h-6 w-auto object-contain" />
                <img src={logoOvo} alt="OVO" className="h-4 w-auto object-contain" />
                <img src={logoShopeePay} alt="ShopeePay" className="h-16 w-auto object-contain" />
              </div>
            </div>

            {notice && (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-700">
                {notice}
              </p>
            )}

            <button
              type="button"
              onClick={() => syncStatus(true)}
              disabled={checking}
              className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary-400 text-body-2 font-bold text-white transition hover:bg-primary-500 disabled:opacity-60"
            >
              {checking && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              <span>{checking ? 'Memeriksa pembayaran...' : 'Konfirmasi Pembayaran'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Link kembali halus di bawah kartu */}
      <div className="relative z-10 mt-5">
        <Link
          to="/pesanan"
          className="text-body-3 font-semibold text-neutral-400 hover:text-primary-500 transition-colors"
        >
          ← Kembali ke Daftar Pesanan
        </Link>
      </div>
    </div>
  );
}
