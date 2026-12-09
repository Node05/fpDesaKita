import React, { useEffect, useMemo, useRef, useState } from 'react';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';
import logoQris from '../../assets/icons/Logo_QRIS.svg.webp';
import logoDana from '../../assets/icons/Logo_dana_blue.svg.webp';
import logoOvo from '../../assets/icons/Logo_ovo_purple.svg.webp';
import logoShopeePay from '../../assets/icons/shopee-pay-logo.png';

function buildQrMatrix(seedText = 'DESAKITA-QRIS') {
  const size = 25;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 0) % 2 === 0;
    }
  }

  return grid;
}

function formatCountdown(secondsLeft) {
  const safe = Math.max(0, secondsLeft);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function QrisPaymentModal({
  isOpen,
  order,
  checking = false,
  statusNotice = '',
  onCheckStatus,
  onClose,
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const qrSvgRef = useRef(null);

  const orderCode = order?.orderCode || order?.order_code || '';
  const totalAmount = Number(order?.grandTotal ?? order?.total_amount ?? 0);
  const items = Array.isArray(order?.items) ? order.items : [];
  const shippingCost = Number(order?.shippingCost ?? order?.shipping_cost ?? 0);
  const discountAmount = Number(order?.discountAmount ?? order?.discount_amount ?? 0);
  const qrisUrl = order?.qrisUrl || order?.qris_url || '';

  const qrMatrix = useMemo(
    () => buildQrMatrix(`DESAKITA|${orderCode}|${totalAmount}`),
    [orderCode, totalAmount]
  );

  useEffect(() => {
    if (!isOpen || !order) return;

    const computeRemaining = () => {
      if (order.expiresAt) {
        return Math.max(
          0,
          Math.floor((new Date(order.expiresAt).getTime() - Date.now()) / 1000)
        );
      }
      if (order.createdAt || order.created_at) {
        const createdMs = new Date(order.createdAt || order.created_at).getTime();
        const expiryMs = createdMs + 15 * 60 * 1000;
        return Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      }
      return 15 * 60;
    };

    setSecondsLeft(computeRemaining());
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const handleCopyAmount = async () => {
    try {
      await navigator.clipboard.writeText(String(totalAmount));
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 1600);
    } catch {
      // Abaikan jika clipboard tidak tersedia
    }
  };

  const handleDownloadQris = () => {
    if (qrisUrl) {
      window.open(qrisUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const svgEl = qrSvgRef.current;
    if (!svgEl) return;

    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#002659';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('QRIS DesaKita', canvas.width / 2, 56);

    ctx.fillStyle = '#002659';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Rp ${totalAmount.toLocaleString('id-ID')}`, canvas.width / 2, 92);

    const qrSize = 400;
    const cell = qrSize / qrMatrix.length;
    const startX = (canvas.width - qrSize) / 2;
    const startY = 124;

    ctx.fillStyle = '#0F172A';
    qrMatrix.forEach((row, r) => {
      row.forEach((filled, c) => {
        if (filled) {
          ctx.fillRect(
            Math.floor(startX + c * cell),
            Math.floor(startY + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      });
    });

    ctx.fillStyle = '#64748B';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Kode Pesanan: ${orderCode}`, canvas.width / 2, 580);

    const link = document.createElement('a');
    link.download = `QRIS-DesaKita-${orderCode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-500/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pembayaran QRIS DesaKita"
    >
      <div className="w-full max-w-[420px] max-h-[92vh] bg-white rounded-2xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden font-primary">
        {/* Header Ringkas */}
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-neutral-200 bg-neutral-100/80 shrink-0">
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

          <div className="flex items-center gap-2">
            <span
              className={`rounded-md px-2 py-0.5 text-[12px] font-bold tabular-nums ${
                secondsLeft <= 180
                  ? 'bg-red-50 text-red-600'
                  : 'bg-white border border-neutral-200 text-primary-500'
              }`}
            >
              {secondsLeft > 0 ? formatCountdown(secondsLeft) : 'Habis'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela pembayaran"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-primary-500 hover:bg-white transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Konten Utama */}
        <div className="overflow-y-auto flex-1 px-6 py-5 text-center">
          <p className="text-[15px] font-bold text-primary-500 leading-snug max-w-[280px] mx-auto">
            Scan kode QR di bawah dengan aplikasi pembayaran Anda
          </p>

          {/* Total Pembayaran */}
          <div className="mt-3">
            <p className="text-[12px] text-neutral-400">Total Pembayaran</p>
            <div className="mt-0.5 flex items-center justify-center gap-2">
              <p className="text-xl font-extrabold text-primary-500 tabular-nums">
                Rp {totalAmount.toLocaleString('id-ID')}
              </p>
              <button
                type="button"
                onClick={handleCopyAmount}
                className="text-[11px] font-semibold text-primary-400 hover:underline cursor-pointer"
              >
                {copiedAmount ? 'Tersalin' : 'Salin'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-neutral-400 hover:text-primary-400 cursor-pointer"
            >
              <span>#{orderCode}</span>
              <span>•</span>
              <span>{showDetails ? 'Tutup rincian' : 'Lihat rincian'}</span>
            </button>

            {showDetails && (
              <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-100/60 p-3 text-left space-y-1.5 text-[12px]">
                {items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-3 text-neutral-500">
                    <span className="truncate">
                      {item.product_name || item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold shrink-0 tabular-nums">
                      Rp {Number(item.subtotal || item.price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
                {shippingCost > 0 && (
                  <div className="flex justify-between gap-3 text-neutral-400">
                    <span>Ongkos Kirim</span>
                    <span className="tabular-nums">Rp {shippingCost.toLocaleString('id-ID')}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between gap-3 text-tertiary-400">
                    <span>Potongan Voucher</span>
                    <span className="tabular-nums">- Rp {discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Kartu QR Minimalis */}
          <div className="mt-4 mx-auto w-fit rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="flex justify-center">
              {qrisUrl ? (
                <img
                  src={qrisUrl}
                  alt="Kode QRIS DesaKita"
                  className="w-52 h-52 object-contain"
                />
              ) : (
                <svg
                  ref={qrSvgRef}
                  viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                  className="w-52 h-52"
                  shapeRendering="crispEdges"
                  aria-label="Kode QRIS DesaKita"
                >
                  <rect width={qrMatrix.length} height={qrMatrix.length} fill="#FFFFFF" />
                  {qrMatrix.map((row, r) =>
                    row.map((filled, c) =>
                      filled ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c}
                          y={r}
                          width={1}
                          height={1}
                          fill="#0F172A"
                        />
                      ) : null
                    )
                  )}
                </svg>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownloadQris}
              className="mt-3 inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold text-neutral-500 hover:text-primary-400 transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
              <span>Unduh QR</span>
            </button>
          </div>

          {/* Powered by QRIS + Aplikasi Pendukung */}
          <div className="mt-4 space-y-2.5">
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
              <img src={logoDana} alt="DANA" className="h-4 w-auto object-contain" />
              <img src={logoOvo} alt="OVO" className="h-4 w-auto object-contain" />
              <img src={logoShopeePay} alt="ShopeePay" className="h-8 w-auto object-contain" />
            </div>
          </div>

          {statusNotice && (
            <p className="mt-4 text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
              {statusNotice}
            </p>
          )}
        </div>

        {/* Footer Tombol Konfirmasi Pembayaran */}
        <div className="px-6 pb-5 pt-2 bg-white shrink-0">
          <button
            type="button"
            onClick={onCheckStatus}
            disabled={checking}
            className="w-full h-11 rounded-xl bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white font-bold text-body-2 transition cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {checking && (
              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            )}
            <span>{checking ? 'Memeriksa pembayaran...' : 'Konfirmasi Pembayaran'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
