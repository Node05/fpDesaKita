import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  deleteProductReview,
  getAuthToken,
  getProductReviews,
  getStoredUser,
  submitProductReview,
} from '../../services/api';

function StarIcon({ filled, className = 'h-4 w-4' }) {
  return (
    <svg
      className={`${className} ${filled ? 'text-amber-400' : 'text-neutral-200'}`}
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 0 0-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 0 0-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
    </svg>
  );
}

function formatReviewDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ProductReviews({ productId }) {
  const isLoggedIn = Boolean(getAuthToken());
  const currentUser = getStoredUser();

  const [summary, setSummary] = useState({
    totalReviews: 0,
    averageRating: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchReviews = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await getProductReviews(productId);
      setSummary(
        res.summary || {
          totalReviews: 0,
          averageRating: 0,
          distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        }
      );
      const list = res.reviews || [];
      setReviews(list);

      // Prefill form if current user already reviewed this product
      if (currentUser?.id) {
        const mine = list.find((r) => Number(r.userId) === Number(currentUser.id));
        if (mine) {
          setRating(mine.rating);
          setComment(mine.comment || '');
        }
      }
    } catch {
      // keep empty state
    } finally {
      setLoading(false);
    }
  }, [productId, currentUser?.id]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const myReview = currentUser?.id
    ? reviews.find((r) => Number(r.userId) === Number(currentUser.id))
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (rating < 1 || rating > 5) {
      setError('Pilih rating antara 1 sampai 5 bintang.');
      return;
    }

    setSubmitting(true);
    try {
      await submitProductReview(productId, {
        rating,
        comment: comment.trim(),
      });
      setSuccess(
        myReview ? 'Ulasan Anda berhasil diperbarui.' : 'Terima kasih! Ulasan Anda berhasil dikirim.'
      );
      await fetchReviews();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan ulasan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    setDeletingId(reviewId);
    setError('');
    setSuccess('');
    try {
      await deleteProductReview(reviewId);
      setComment('');
      setRating(5);
      setSuccess('Ulasan berhasil dihapus.');
      await fetchReviews();
    } catch (err) {
      setError(err.message || 'Gagal menghapus ulasan.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="ulasan" className="mt-12 pt-10 border-t border-neutral-200 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-primary-500 tracking-tight">
            Ulasan Pembeli
          </h2>
          <p className="mt-1 text-body-3 text-neutral-400">
            Penilaian dan pengalaman asli pembeli DesaKita
          </p>
        </div>
        <span className="text-body-3 font-semibold text-neutral-400 tabular-nums">
          {summary.totalReviews} ulasan
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Kiri (4 kolom): Ringkasan Rating + Form Tulis Ulasan */}
        <div className="lg:col-span-4 space-y-5">
          {/* Ringkasan Rating */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center gap-4">
              <div className="text-center pr-4 border-r border-neutral-200">
                <p className="text-3xl font-bold text-primary-500 tabular-nums">
                  {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : '0.0'}
                </p>
                <div className="mt-1 flex items-center justify-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon
                      key={n}
                      filled={n <= Math.round(summary.averageRating)}
                      className="h-3.5 w-3.5"
                    />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-neutral-400 tabular-nums">
                  {summary.totalReviews} ulasan
                </p>
              </div>

              <div className="flex-1 space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = summary.distribution?.[star] || 0;
                  const pct =
                    summary.totalReviews > 0
                      ? Math.round((count / summary.totalReviews) * 100)
                      : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-[12px]">
                      <span className="w-3 font-semibold text-neutral-500 tabular-nums">
                        {star}
                      </span>
                      <StarIcon filled={true} className="h-3 w-3 shrink-0" />
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-100">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-amber-400"
                        />
                      </div>
                      <span className="w-6 text-right text-[11px] text-neutral-400 tabular-nums">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Info / Edit Ulasan */}
          {isLoggedIn && myReview ? (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-body-2 font-bold text-primary-500">
                  Perbarui Ulasan Anda
                </h3>
                <button
                  type="button"
                  disabled={deletingId === myReview.id}
                  onClick={() => handleDelete(myReview.id)}
                  className="cursor-pointer text-[12px] font-semibold text-red-600 hover:underline disabled:opacity-50"
                >
                  {deletingId === myReview.id ? 'Menghapus...' : 'Hapus'}
                </button>
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                  {error}
                </p>
              )}
              {success && (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-700">
                  {success}
                </p>
              )}

              <div>
                <p className="text-[12px] font-semibold text-neutral-500 mb-1.5">
                  Penilaian
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Beri ${star} bintang`}
                      className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                    >
                      <StarIcon
                        filled={star <= (hoverRating || rating)}
                        className="h-6 w-6"
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-[12px] font-semibold text-neutral-400">
                    {hoverRating || rating}/5
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-neutral-500 mb-1.5">
                  Komentar
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ceritakan kualitas produk, kemasan, atau kecepatan pengiriman..."
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-body-3 text-neutral-500 outline-none transition focus:border-primary-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-primary-400 py-2.5 text-body-3 font-bold text-white transition hover:bg-primary-500 disabled:opacity-50"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h3 className="text-body-2 font-bold text-primary-500">
                Ingin memberi ulasan?
              </h3>
              <p className="mt-1 text-body-3 leading-relaxed text-neutral-400">
                Ulasan dapat ditulis melalui menu <strong>Pesanan Saya</strong> setelah Anda menerima produk yang dibeli.
              </p>
              {isLoggedIn && (
                <Link
                  to="/pesanan"
                  className="mt-3 inline-block text-body-3 font-semibold text-primary-400 hover:underline"
                >
                  Buka Pesanan Saya &rarr;
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Kanan (8 kolom): Daftar Ulasan */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="space-y-3">
              <div className="h-24 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
              <div className="h-24 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
              <p className="text-body-2 font-semibold text-neutral-500">
                Belum ada ulasan untuk produk ini
              </p>
              <p className="mt-1 text-body-3 text-neutral-400">
                Jadilah yang pertama membagikan pengalaman berbelanja produk ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
              {reviews.map((rev) => {
                const initials = (rev.reviewerName || 'U')
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join('');

                return (
                  <article key={rev.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[12px] font-bold text-primary-500">
                          {initials}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-body-2 font-bold text-primary-500">
                              {rev.reviewerName}
                            </p>
                            {rev.verifiedPurchase && (
                              <span className="text-[11px] font-semibold text-emerald-600">
                                &bull; Pembelian Terverifikasi
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <StarIcon
                                  key={n}
                                  filled={n <= rev.rating}
                                  className="h-3.5 w-3.5"
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-neutral-400">
                              {formatReviewDate(rev.updatedAt || rev.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {rev.comment && (
                      <p className="mt-3 text-body-2 leading-relaxed text-neutral-500 whitespace-pre-line">
                        {rev.comment}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
