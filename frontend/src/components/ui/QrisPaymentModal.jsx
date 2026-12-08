import React, { useEffect, useMemo, useRef, useState } from 'react';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';

/**
 * Generator pola QR deterministik untuk pratinjau QRIS DesaKita.
 * Jika sudah memiliki file gambar QRIS resmi DesaKita (mis. qris-desakita.png),
 * cukup ganti bagian <svg> di bawah dengan <img src={qrisDesaKitaImg} ... />.
 */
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
  return `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function QrisPaymentModal({
  isOpen,
  order,
  confirming = false,
  statusNotice = '',
  onConfirmPaid,
  onClose,
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [showHowToPay, setShowHowToPay] = useState(false);
  const [copiedField, setCopiedField] = useState('');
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

  const handleCopy = async (text, field) => {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 1800);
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
    canvas.width = 640;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background putih bersih
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Strip hijau & navy DesaKita di atas
    ctx.fillStyle = '#1A2B5C';
    ctx.fillRect(0, 0, canvas.width, 16);

    // Header teks
    ctx.fillStyle = '#1A2B5C';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('QRIS DesaKita', canvas.width / 2, 82);

    ctx.fillStyle = '#64748B';
    ctx.font = '18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('QR Code Standar Pembayaran Nasional', canvas.width / 2, 114);

    ctx.fillStyle = '#1A2B5C';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Rp ${totalAmount.toLocaleString('id-ID')}`, canvas.width / 2, 162);

    // Gambar matriks QR langsung ke canvas
    const qrSize = 420;
    const cell = qrSize / qrMatrix.length;
    const startX = (canvas.width - qrSize) / 2;
    const startY = 196;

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

    // Footer info
    ctx.fillStyle = '#334155';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Kode Pesanan: ${orderCode}`, canvas.width / 2, 674);

    ctx.fillStyle = '#64748B';
    ctx.font = '17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Rekening Bersama DesaKita • Dana Aman Terverifikasi', canvas.width / 2, 712);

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
      <div className="w-full max-w-md max-h-[92vh] bg-white rounded-2xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden font-primary">
        {/* Header Modal */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-neutral-200 bg-white shrink-0">
          <img
            src={logoDesaKita}
            alt="DesaKita"
            className="h-7 w-auto object-contain"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pembayaran"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-primary-500 hover:bg-neutral-100 transition cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Konten Scrollable */}
        <div className="overflow-y-auto flex-1">
          {/* Blok Nominal & Kode Pesanan */}
          <div className="px-5 py-4 bg-neutral-100/80 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <p className="text-2xl font-extrabold text-primary-500 tracking-tight">
                Rp {totalAmount.toLocaleString('id-ID')}
              </p>
              <button
                type="button"
                onClick={() => handleCopy(totalAmount, 'amount')}
                title="Salin nominal"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold text-primary-400 hover:bg-white transition cursor-pointer"
              >
                {copiedField === 'amount' ? 'Tersalin' : 'Salin'}
              </button>
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2 text-body-3">
              <div className="flex items-center gap-1.5 text-neutral-400 min-w-0">
                <span className="truncate">Kode #{orderCode}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(orderCode, 'code')}
                  className="text-primary-400 hover:underline font-semibold shrink-0 cursor-pointer"
                >
                  {copiedField === 'code' ? 'Tersalin' : 'Salin'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowDetails((prev) => !prev)}
                className="inline-flex items-center gap-1 font-bold text-primary-400 hover:text-primary-500 shrink-0 cursor-pointer"
              >
                <span>Rincian</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${showDetails ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
            </div>

            {showDetails && (
              <div className="mt-3 pt-3 border-t border-neutral-200 space-y-1.5 text-body-3">
                {items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-3 text-neutral-500">
                    <span className="truncate">
                      {item.product_name || item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold shrink-0">
                      Rp {Number(item.subtotal || item.price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
                {shippingCost > 0 && (
                  <div className="flex justify-between gap-3 text-neutral-400">
                    <span>Ongkos Kirim</span>
                    <span>Rp {shippingCost.toLocaleString('id-ID')}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between gap-3 text-tertiary-400">
                    <span>Potongan Voucher</span>
                    <span>- Rp {discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Strip Batas Waktu */}
          <div
            className={`px-5 py-2 text-center text-body-3 font-semibold border-b border-neutral-200 ${
              secondsLeft <= 180
                ? 'bg-red-50 text-red-600'
                : 'bg-tertiary-100/35 text-tertiary-400'
            }`}
          >
            {secondsLeft > 0
              ? `Bayar dalam ${formatCountdown(secondsLeft)}`
              : 'Waktu pembayaran telah habis'}
          </div>

          {/* Area QRIS */}
          <div className="px-5 py-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-body-1 font-bold text-primary-500">QRIS</span>
              <span className="text-body-3 font-semibold text-tertiary-400">
                Rekening Bersama DesaKita
              </span>
            </div>

            {/* Kartu QR */}
            <div className="mx-auto max-w-[260px] rounded-xl border border-neutral-200 bg-white p-4 shadow-small text-center relative overflow-hidden">
              {/* Aksen sudut khas kartu QRIS */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-primary-400" />
              <div className="absolute bottom-0 right-0 w-10 h-10 bg-tertiary-300/15 rounded-tl-full" />

              <div className="pt-1 flex items-center justify-between text-left border-b border-neutral-200/80 pb-2.5">
                <div>
                  <p className="text-sm font-extrabold tracking-wide text-primary-500 leading-none">
                    QRIS
                  </p>
                  <p className="text-[10px] text-neutral-400 mt-0.5 leading-tight">
                    QR Code Standar Pembayaran Nasional
                  </p>
                </div>
                <span className="text-[10px] font-bold text-tertiary-400 bg-tertiary-100/50 px-2 py-0.5 rounded">
                  ESCROW
                </span>
              </div>

              <p className="mt-3 text-body-2 font-bold text-primary-500">DesaKita</p>

              {/* Gambar QRIS Asli dari Payment Gateway (fallback ke SVG jika kosong) */}
              <div className="mt-2.5 flex justify-center">
                {qrisUrl ? (
                  <img
                    src={qrisUrl}
                    alt="Kode QRIS DesaKita"
                    className="w-48 h-48 object-contain"
                  />
                ) : (
                  <svg
                    ref={qrSvgRef}
                    viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                    className="w-44 h-44"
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
                            fill="#1A2B5C"
                          />
                        ) : null
                      )
                    )}
                  </svg>
                )}
              </div>

              <p className="mt-2.5 text-[11px] text-neutral-400">
                Dana ditahan DesaKita &amp; diteruskan ke penjual saat paket diterima
              </p>
            </div>

            {/* Accordion Cara Pembayaran */}
            <div className="mt-5 border-t border-neutral-200 pt-3.5">
              <button
                type="button"
                onClick={() => setShowHowToPay((prev) => !prev)}
                className="w-full flex items-center justify-between text-body-3 font-bold text-primary-400 hover:text-primary-500 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
                    />
                  </svg>
                  <span>Cara Pembayaran</span>
                </span>
                <svg
                  className={`w-4 h-4 transition-transform ${showHowToPay ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {showHowToPay && (
                <ol className="mt-2.5 space-y-1.5 text-body-3 text-neutral-400 list-decimal list-inside leading-relaxed">
                  <li>Buka aplikasi m-banking atau e-wallet (BCA, BRI, Mandiri, BNI, GoPay, OVO, DANA).</li>
                  <li>Pilih menu <strong>Scan QRIS</strong> atau unggah gambar dari tombol <strong>Unduh QRIS</strong>.</li>
                  <li>Pastikan penerima tertulis <strong>DesaKita</strong> dan nominal sesuai tagihan.</li>
                  <li>Klik <strong>Saya Sudah Bayar</strong>. Tim DesaKita mengecek mutasi rutin setiap hari dan meneruskan dana ke penjual setelah pesanan diterima.</li>
                </ol>
              )}
            </div>
          </div>
        </div>

        {/* Footer Tombol */}
        <div className="px-5 py-4 border-t border-neutral-200 bg-white space-y-2.5 shrink-0">
          {statusNotice && (
            <p className="text-body-3 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
              {statusNotice}
            </p>
          )}
          <button
            type="button"
            onClick={handleDownloadQris}
            className="w-full h-11 rounded-lg border border-primary-400 text-primary-400 hover:bg-neutral-100 font-bold text-body-2 transition cursor-pointer"
          >
            Unduh QRIS
          </button>
          <button
            type="button"
            onClick={onConfirmPaid}
            disabled={confirming}
            className="w-full h-11 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white font-bold text-body-2 transition cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {confirming && (
              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            )}
            <span>{confirming ? 'Mengecek status...' : 'Cek Status / Saya Sudah Bayar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
