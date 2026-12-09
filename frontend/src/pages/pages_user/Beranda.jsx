import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import UserLayout from "../../components/layout/UserLayout";
import ProductCard from "../../components/ui/ProductCard";
import Pagination from "../../components/ui/Pagination";
import welcome from "../../assets/welcome-beranda.png";
import qris from "../../assets/qris-beranda.png";
import imgsale from "../../assets/img-sale.jpg";
import notFoundCart from "../../assets/notfoundcart.png";
import { getCategories, getProducts } from "../../services/api";
import { addToCart } from "../../services/cart";

const ITEMS_PER_PAGE = 9; // 3 baris x 3 kolom di desktop

const BANNER_SLIDES = [
  {
    id: "welcome",
    image: welcome,
    overlay:
      "bg-gradient-to-r from-[#08244B]/85 via-[#08244B]/70 to-[#08244B]/35",
    eyebrow: "Selamat Datang di DesaKita",
    title: "Katalog Komoditas Panen dan Olahan UMKM Desa",
    description:
      "Belanja langsung dari petani dan perajin desa dengan harga transparan dan kualitas segar.",
  },
  {
    id: "promo-desember",
    image: imgsale,
    overlay:
      "bg-gradient-to-r from-[#12372A]/90 via-[#12372A]/75 to-[#08244B]/45",
    eyebrow: "Promo Spesial Akhir Tahun",
    title: "Hemat Rp 15.000 untuk Semua Produk UMKM Desa",
    description: "Gunakan kode voucher di halaman pembayaran sebelum checkout.",
    voucherCode: "DESEMBERCERIA",
  },
  {
    id: "qris-escrow",
    image: qris,
    overlay:
      "bg-gradient-to-r from-[#08244B]/88 via-[#08244B]/72 to-[#08244B]/35",
    eyebrow: "Transaksi Aman & Nyaman",
    title: "Bayar Praktis via QRIS Rekening Bersama DesaKita",
    description:
      "Dana ditahan aman oleh DesaKita dan diteruskan ke penjual setelah pesanan Anda terima.",
  },
];

const defaultProductImage =
  "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80";

const parsePriceDigits = (value) => String(value || "").replace(/\D/g, "");

const formatPriceInput = (value) => {
  const digits = parsePriceDigits(value);
  return digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : "";
};

export default function Beranda() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "";
  const urlQuery = searchParams.get("q") || "";
  const activeMinPrice = parsePriceDigits(searchParams.get("min_price") || "");
  const activeMaxPrice = parsePriceDigits(searchParams.get("max_price") || "");
  const activeSort = searchParams.get("sort") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryInput, setCategoryInput] = useState(activeCategory);
  const [minPriceInput, setMinPriceInput] = useState(activeMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(activeMaxPrice);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchKeyword, setSearchKeyword] = useState(urlQuery);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isBannerHovered, setIsBannerHovered] = useState(false);
  const [copiedVoucher, setCopiedVoucher] = useState(false);
  const catalogRef = useRef(null);

  useEffect(() => {
    if (isBannerHovered) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isBannerHovered]);

  useEffect(() => {
    let isMounted = true;
    async function fetchCategories() {
      try {
        const data = await getCategories();
        if (isMounted && Array.isArray(data)) {
          setCategories(data);
        }
      } catch {
        // Abaikan jika gagal memuat kategori
      }
    }
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setCategoryInput(activeCategory);
    setMinPriceInput(activeMinPrice);
    setMaxPriceInput(activeMaxPrice);
  }, [activeCategory, activeMinPrice, activeMaxPrice]);

  const handleCopyVoucher = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedVoucher(true);
      setTimeout(() => setCopiedVoucher(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak tersedia
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");
        const data = await getProducts({
          category: activeCategory,
          search: urlQuery,
          min_price: activeMinPrice,
          max_price: activeMaxPrice,
          sort: activeSort,
        });
        if (isMounted) {
          const normalized = (Array.isArray(data) ? data : []).map((item) => ({
            ...item,
            price: Number(item.price || 0),
            unit: item.unit || "pcs",
            image: item.image || defaultProductImage,
          }));
          setProducts(normalized);
          setCurrentPage(1);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Gagal memuat daftar produk.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, [activeCategory, urlQuery, activeMinPrice, activeMaxPrice, activeSort]);

  useEffect(() => {
    setSearchKeyword(urlQuery);
    setCurrentPage(1);
  }, [urlQuery]);

  const updateFilterParams = (updates) => {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
      ) {
        nextParams.set(key, String(value).trim());
      } else {
        nextParams.delete(key);
      }
    });
    setSearchParams(nextParams, { replace: true });
    setCurrentPage(1);
  };

  // Reset ke halaman 1 setiap kali kata kunci pencarian berubah
  const handleSearch = (keyword) => {
    setSearchKeyword(keyword);
    updateFilterParams({ q: keyword });
  };

  const handleApplyFilter = (e) => {
    e.preventDefault();
    updateFilterParams({
      category: categoryInput,
      min_price: minPriceInput,
      max_price: maxPriceInput,
    });
  };

  const hasActiveFilters = Boolean(
    activeCategory ||
    searchKeyword ||
    activeMinPrice ||
    activeMaxPrice ||
    activeSort,
  );

  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const paginatedProducts = products.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddToCart = (product, quantity) => {
    addToCart(product, quantity);
    alert(`Berhasil menambahkan ${quantity}x ${product.name} ke keranjang!`);
  };

  // Hero Banner Carousel Katalog
  const catalogBanner = (
    <div
      className="relative w-full h-56 sm:h-64 md:h-72 rounded-[24px] overflow-hidden shadow-sm select-none group"
      onMouseEnter={() => setIsBannerHovered(true)}
      onMouseLeave={() => setIsBannerHovered(false)}
    >
      {/* Slides Track */}
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {BANNER_SLIDES.map((slide) => (
          <div key={slide.id} className="relative w-full h-full shrink-0">
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className={`absolute inset-0 ${slide.overlay}`} />

            <div className="relative z-10 h-full px-6 sm:px-10 md:px-14 flex flex-col justify-center max-w-2xl">
              <p className="text-body-3 sm:text-body-2 font-primary font-semibold text-sky-200 tracking-wide">
                {slide.eyebrow}
              </p>
              <h1 className="mt-1 text-xl sm:text-3xl md:text-heading-3 font-primary font-bold text-white leading-snug">
                {slide.title}
              </h1>
              <p className="mt-2 text-body-3 sm:text-body-2 font-primary text-white/85 leading-relaxed max-w-xl hidden sm:block">
                {slide.description}
              </p>

              {slide.voucherCode && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/15 border border-white/30 backdrop-blur-xs">
                    <span className="text-body-3 text-white/80">Kode:</span>
                    <span className="font-primary font-extrabold tracking-wider text-body-2 text-white">
                      {slide.voucherCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyVoucher(slide.voucherCode)}
                    className="px-4 py-1.5 rounded-lg bg-white text-primary-500 hover:bg-neutral-100 font-primary font-bold text-body-3 transition cursor-pointer"
                  >
                    {copiedVoucher ? "Kode Tersalin ✓" : "Salin Voucher"}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tombol Navigasi Kiri & Kanan */}
      <button
        type="button"
        onClick={() =>
          setActiveSlide(
            (prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length,
          )
        }
        aria-label="Slide sebelumnya"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5 8.25 12l7.5-7.5"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={() =>
          setActiveSlide((prev) => (prev + 1) % BANNER_SLIDES.length)
        }
        aria-label="Slide berikutnya"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m8.25 4.5 7.5 7.5-7.5 7.5"
          />
        </svg>
      </button>

      {/* Indikator Titik Slide */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {BANNER_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveSlide(idx)}
            aria-label={`Pilih slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              activeSlide === idx
                ? "w-7 bg-white"
                : "w-2 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );

  return (
    <UserLayout banner={catalogBanner} onSearch={handleSearch}>
      <section ref={catalogRef} className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg sm:text-xl font-primary font-bold text-secondary-300">
            {searchKeyword
              ? `Hasil Pencarian "${searchKeyword}"`
              : activeCategory
                ? `Kategori: ${activeCategory.replace(/-/g, " ")}`
                : "Rekomendasi"}
          </h2>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="text-body-3 font-primary font-semibold text-primary-400 hover:underline cursor-pointer"
            >
              Tampilkan semua produk
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="mb-6 p-3.5 sm:p-4 bg-white rounded-2xl border border-neutral-200 flex flex-col lg:flex-row lg:items-center gap-3">
          <form
            onSubmit={handleApplyFilter}
            className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1"
          >
            {/* Filter Kategori */}
            <div className="relative">
              <select
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-xl border border-neutral-200 text-body-3 font-primary text-neutral-500 bg-white focus:outline-none focus:border-primary-400 cursor-pointer"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <svg
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19.5 8.25-7.5 7.5-7.5-7.5"
                />
              </svg>
            </div>

            {/* Filter Range Harga */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                placeholder="Harga min (Rp)"
                value={formatPriceInput(minPriceInput)}
                onChange={(e) =>
                  setMinPriceInput(parsePriceDigits(e.target.value))
                }
                className="w-full sm:w-36 px-3.5 py-2 rounded-xl border border-neutral-200 text-body-3 font-primary text-neutral-500 placeholder:text-neutral-300 bg-white focus:outline-none focus:border-primary-400"
              />
              <span className="text-neutral-300">-</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Harga max (Rp)"
                value={formatPriceInput(maxPriceInput)}
                onChange={(e) =>
                  setMaxPriceInput(parsePriceDigits(e.target.value))
                }
                className="w-full sm:w-36 px-3.5 py-2 rounded-xl border border-neutral-200 text-body-3 font-primary text-neutral-500 placeholder:text-neutral-300 bg-white focus:outline-none focus:border-primary-400"
              />
            </div>

            {/* Tombol Terapkan khusus Filter */}
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary-400 hover:bg-primary-500 text-white text-body-3 font-primary font-semibold transition cursor-pointer shrink-0"
            >
              Terapkan
            </button>
          </form>

          {/* Sort */}
          <div className="relative">
            <select
              value={activeSort}
              onChange={(e) => updateFilterParams({ sort: e.target.value })}
              className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-xl border border-neutral-200 text-body-3 font-primary text-neutral-500 bg-white focus:outline-none focus:border-primary-400 cursor-pointer"
            >
              <option value="">Urutkan: Rekomendasi</option>
              <option value="price_asc">Harga: Termurah</option>
              <option value="price_desc">Harga: Termahal</option>
              <option value="newest">Terbaru</option>
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m19.5 8.25-7.5 7.5-7.5-7.5"
              />
            </svg>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3.5 animate-pulse"
              >
                <div className="w-full aspect-square rounded-xl bg-slate-200" />
                <div className="mt-3 h-4 bg-slate-200 rounded w-3/4" />
                <div className="mt-3 h-5 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-body-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        ) : paginatedProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={products.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <img
              src={notFoundCart}
              alt="Produk tidak ditemukan"
              className="w-44 sm:w-52 h-auto object-contain mix-blend-multiply select-none"
            />
            <p className="mt-2 text-body-1 font-semibold text-primary-500">
              Mohon maaf, produk yang Anda cari tidak tersedia.
            </p>
            {searchKeyword && (
              <p className="mt-1 text-body-3 text-neutral-400">
                Tidak ada hasil untuk &ldquo;{searchKeyword}&rdquo;.
              </p>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="mt-4 cursor-pointer text-body-3 font-semibold text-primary-400 hover:text-primary-500 hover:underline"
              >
                Tampilkan semua produk
              </button>
            )}
          </div>
        )}
      </section>
    </UserLayout>
  );
}
