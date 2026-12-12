import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import ProductReviews from "../../components/product/ProductReviews";
import Footer from "../../components/layout/Footer";
import QuantitySelector from "../../components/ui/QuantitySelector";
import {
  createOrGetChatConversation,
  getAuthToken,
  getProductBySlug,
  getProducts,
} from "../../services/api";
import { addToCart } from "../../services/cart";

const defaultProductImage =
  "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80";

const defaultStoreImage =
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80";

function CompactProductCard({ item, showStore = false }) {
  return (
    <Link
      to={`../${encodeURIComponent(item.slug)}`}
      relative="path"
      className="group bg-white rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition p-3.5 flex flex-col"
    >
      <div className="w-full aspect-square rounded-xl bg-neutral-100 overflow-hidden">
        <img
          src={item.image || defaultProductImage}
          alt={item.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultProductImage;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      </div>

      <div className="mt-3 flex flex-col flex-1">
        <p className="text-body-3 font-bold uppercase tracking-wider text-tertiary-300 truncate">
          {item.category_name}
        </p>

        <h3 className="mt-1 text-body-2 font-bold text-neutral-500 group-hover:text-primary-400 transition line-clamp-2 leading-snug">
          {item.name}
        </h3>

        <div className="mt-auto pt-3">
          <p className="text-body-1 font-extrabold text-primary-500">
            Rp {Number(item.price || 0).toLocaleString("id-ID")}
            <span className="text-body-3 font-normal text-neutral-400">
              {" "}
              / {item.unit || "pcs"}
            </span>
          </p>

          {showStore && item.umkm_name && (
            <p className="mt-1 text-body-3 text-neutral-400 truncate">
              {item.umkm_name}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function DetailProduk() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("deskripsi");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [startingChat, setStartingChat] = useState(false);

  const [storeProducts, setStoreProducts] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isFallbackRelated, setIsFallbackRelated] = useState(false);
  const [loadingRelated, setLoadingRelated] = useState(false);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    setQuantity(1);
    setActiveTab("deskripsi");
    setNotice("");
    setStoreProducts([]);
    setRelatedProducts([]);
    setIsFallbackRelated(false);

    async function fetchDetail() {
      try {
        setLoading(true);
        setError("");
        const data = await getProductBySlug(slug);
        if (isMounted) {
          setProduct(data);
          const firstImage =
            (Array.isArray(data.images) && data.images[0]) ||
            defaultProductImage;
          setSelectedImage(firstImage);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Gagal memuat detail produk.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!product?.id) return;
    let isMounted = true;

    async function fetchRecommendations() {
      try {
        setLoadingRelated(true);
        const [sameStoreData, sameCategoryData] = await Promise.all([
          getProducts({
            umkm_id: product.umkm_id,
            exclude_id: product.id,
            limit: 4,
          }),
          getProducts({
            category_id: product.category_id,
            exclude_id: product.id,
            exclude_umkm_id: product.umkm_id,
            limit: 4,
          }),
        ]);

        let finalRelated = Array.isArray(sameCategoryData)
          ? sameCategoryData
          : [];
        let fallbackUsed = false;

        if (finalRelated.length === 0) {
          const fallbackData = await getProducts({
            exclude_id: product.id,
            exclude_umkm_id: product.umkm_id,
            limit: 4,
          });
          finalRelated = Array.isArray(fallbackData) ? fallbackData : [];
          fallbackUsed = true;
        }

        if (isMounted) {
          setStoreProducts(Array.isArray(sameStoreData) ? sameStoreData : []);
          setRelatedProducts(finalRelated);
          setIsFallbackRelated(fallbackUsed);
        }
      } catch {
        if (isMounted) {
          setStoreProducts([]);
          setRelatedProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoadingRelated(false);
        }
      }
    }

    fetchRecommendations();
    return () => {
      isMounted = false;
    };
  }, [product?.id, product?.umkm_id, product?.category_id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setNotice(
      `Berhasil menambahkan ${quantity}x ${product.name} ke keranjang.`,
    );
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    navigate("/keranjang");
  };

  const handleChatSeller = async () => {
    if (!product || startingChat) return;
    if (!getAuthToken()) {
      navigate("/login");
      return;
    }
    setStartingChat(true);
    setNotice("");
    try {
      const res = await createOrGetChatConversation({
        umkmId: product.umkm_id,
        productId: product.id,
      });
      if (res?.conversationId) {
        navigate(`/chat/${res.conversationId}`);
      }
    } catch (err) {
      setNotice(err.message || "Gagal membuka percakapan dengan penjual.");
    } finally {
      setStartingChat(false);
    }
  };

  const formatWhatsAppUrl = (phone, productName) => {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, "");
    const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    const text = encodeURIComponent(
      `Halo, saya tertarik dengan produk "${productName}" di DesaKita.`,
    );
    return `https://wa.me/${intl}?text=${text}`;
  };

  const isLoggedIn = Boolean(getAuthToken());

  return (
    <div className="min-h-screen bg-white font-primary text-neutral-500 flex flex-col">
      <Navbar isLoggedIn={true} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {/* Bar Atas: Kembali + Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-neutral-200">
          <button
            type="button"
            onClick={() => navigate(-1)}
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
            <span>Kembali</span>
          </button>

          {product && (
            <nav className="flex items-center gap-2 text-body-3 text-neutral-300">
              <Link to="/beranda" className="hover:text-primary-400 transition">
                Beranda
              </Link>
              <span>/</span>
              <span>{product.category_name}</span>
              <span>/</span>
              <span className="text-neutral-500 font-semibold truncate max-w-[200px] sm:max-w-xs">
                {product.name}
              </span>
            </nav>
          )}
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
            <div className="lg:col-span-6 space-y-4">
              <div className="w-full aspect-[4/3] rounded-xl bg-neutral-100" />
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-lg bg-neutral-100"
                  />
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <div className="h-4 bg-neutral-100 rounded w-1/4" />
              <div className="h-8 bg-neutral-100 rounded w-3/4" />
              <div className="h-10 bg-neutral-100 rounded w-1/2" />
              <div className="h-12 bg-neutral-100 rounded w-full mt-6" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="my-14 max-w-md mx-auto text-center">
            <p className="text-body-1 font-bold text-neutral-500">
              {error || "Produk tidak ditemukan."}
            </p>
            <p className="mt-2 text-body-2 text-neutral-400">
              Produk mungkin sudah tidak tersedia atau tautannya berubah.
            </p>
            <Link
              to="/beranda"
              className="mt-5 inline-flex items-center px-5 py-2.5 rounded-lg bg-primary-400 text-white text-body-2 font-bold hover:bg-primary-500 transition"
            >
              Kembali ke Beranda
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              {/* Kolom Kiri */}
              <div className="lg:col-span-6">
                {/* Foto Utama */}
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
                  <img
                    src={selectedImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Thumbnail */}
                {Array.isArray(product.images) && product.images.length > 1 && (
                  <div className="mt-3 grid grid-cols-4 sm:grid-cols-5 gap-3">
                    {product.images.map((imgUrl, idx) => {
                      const isActive = imgUrl === selectedImage;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedImage(imgUrl)}
                          className={`aspect-square rounded-lg overflow-hidden border transition cursor-pointer ${
                            isActive
                              ? "border-primary-400 ring-2 ring-primary-400/30"
                              : "border-neutral-200 hover:border-neutral-300"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${product.name} ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Deskripsi & Info Toko */}
                <div className="mt-8">
                  <div className="flex items-center gap-6 border-b border-neutral-200">
                    <button
                      type="button"
                      onClick={() => setActiveTab("deskripsi")}
                      className={`pb-3 text-body-2 font-bold -mb-px border-b-2 transition cursor-pointer ${
                        activeTab === "deskripsi"
                          ? "text-primary-400 border-primary-400"
                          : "text-neutral-300 border-transparent hover:text-neutral-500"
                      }`}
                    >
                      Deskripsi Produk
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("toko")}
                      className={`pb-3 text-body-2 font-bold -mb-px border-b-2 transition cursor-pointer ${
                        activeTab === "toko"
                          ? "text-primary-400 border-primary-400"
                          : "text-neutral-300 border-transparent hover:text-neutral-500"
                      }`}
                    >
                      Informasi Penjual
                    </button>
                  </div>

                  {activeTab === "deskripsi" ? (
                    <div className="pt-5 text-body-2 text-neutral-400 leading-relaxed whitespace-pre-line">
                      {product.description ||
                        "Belum ada deskripsi tambahan untuk produk ini."}
                    </div>
                  ) : (
                    <div className="pt-5 space-y-2.5 text-body-2 text-neutral-400 leading-relaxed">
                      <p className="font-bold text-neutral-500">
                        {product.umkm_name}
                      </p>
                      {product.umkm_description && (
                        <p>{product.umkm_description}</p>
                      )}
                      <p>
                        <span className="font-semibold text-neutral-500">
                          Alamat:{" "}
                        </span>
                        {[
                          product.umkm_address,
                          product.umkm_village,
                          product.umkm_district,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {product.umkm_phone && (
                        <p>
                          <span className="font-semibold text-neutral-500">
                            WhatsApp:{" "}
                          </span>
                          {product.umkm_phone}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Kolom Kanan */}
              <div className="lg:col-span-6 lg:sticky lg:top-24">
                <p className="text-body-3 font-bold uppercase tracking-wider text-tertiary-300">
                  {product.category_name}
                </p>

                <h1 className="mt-1.5 text-2xl sm:text-heading-3 font-bold text-neutral-500 leading-snug tracking-tight">
                  {product.name}
                </h1>

                {/* Metadata */}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-3 text-neutral-400">
                  <span className="inline-flex items-center gap-1 font-semibold text-neutral-500">
                    <svg
                      className="w-4 h-4 text-[#FFC800]"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    5.0
                  </span>
                  <span>•</span>
                  <span>
                    Dikirim dari{" "}
                    <strong className="font-semibold text-neutral-500">
                      {[product.umkm_village, product.umkm_district]
                        .filter(Boolean)
                        .join(", ")}
                    </strong>
                  </span>
                  <span>•</span>
                  {(() => {
                    const stockNum = Number(product.stock ?? 0);
                    const isAvailable = product.availability === "available" && stockNum > 0;
                    if (!isAvailable) {
                      return <span className="font-semibold text-red-600">Stok Habis</span>;
                    }
                    if (stockNum <= 10) {
                      return (
                        <span className="font-semibold text-amber-600">
                          Stok Menipis (sisa {stockNum})
                        </span>
                      );
                    }
                    return (
                      <span className="font-semibold text-tertiary-300">
                        Stok Tersedia ({stockNum})
                      </span>
                    );
                  })()}
                </div>

                {/* Harga */}
                <div className="mt-6 py-5 border-y border-neutral-200 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-[34px] font-extrabold text-primary-500 tracking-tight">
                    Rp {Number(product.price || 0).toLocaleString("id-ID")}
                  </span>
                  <span className="text-body-2 text-neutral-400">
                    / {product.unit || "pcs"}
                  </span>
                </div>

                {/* Jumlah */}
                {(() => {
                  const maxStock = Math.max(0, Number(product.stock ?? 0));
                  const isOutOfStock = product.availability !== "available" || maxStock <= 0;
                  return (
                    <>
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-body-2 font-bold text-neutral-500">
                            Jumlah Pembelian
                          </p>
                          <p className="text-body-3 text-neutral-400">
                            {isOutOfStock
                              ? "Stok produk sedang habis"
                              : `Stok tersisa ${maxStock} ${product.unit || "pcs"}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-6">
                          <QuantitySelector
                            quantity={quantity}
                            max={maxStock > 0 ? maxStock : 1}
                            onDecrease={() =>
                              setQuantity((prev) => Math.max(1, prev - 1))
                            }
                            onIncrease={() =>
                              setQuantity((prev) =>
                                maxStock > 0 ? Math.min(maxStock, prev + 1) : prev + 1
                              )
                            }
                          />

                          <div className="text-right min-w-[120px]">
                            <p className="text-body-3 text-neutral-400">Subtotal</p>
                            <p className="text-body-1 font-extrabold text-neutral-500">
                              Rp{" "}
                              {(Number(product.price || 0) * quantity).toLocaleString(
                                "id-ID",
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {notice && (
                        <div className="mt-4 text-body-3 font-semibold text-tertiary-400 bg-tertiary-100/35 border border-tertiary-200 rounded-lg px-3.5 py-2.5">
                          {notice}
                        </div>
                      )}

                      {/* Tombol Aksi */}
                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={handleAddToCart}
                          className="h-11 px-5 rounded-lg border border-primary-400 text-primary-400 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed font-primary font-bold text-body-2 inline-flex items-center justify-center gap-2 transition cursor-pointer"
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
                              d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                            />
                          </svg>
                          <span>{isOutOfStock ? "Stok Habis" : "+ Keranjang"}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={handleBuyNow}
                          className="h-11 px-5 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-primary font-bold text-body-2 inline-flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          <span>{isOutOfStock ? "Tidak Tersedia" : "Beli Sekarang"}</span>
                        </button>
                      </div>
                    </>
                  );
                })()}

                {/* Tombol Chat Penjual (Real-Time DesaKita Chat) */}
                <button
                  type="button"
                  disabled={startingChat}
                  onClick={handleChatSeller}
                  className="mt-3 w-full h-10 rounded-lg border border-primary-300 bg-white hover:bg-primary-100/20 text-primary-500 font-primary font-semibold text-body-3 inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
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
                      d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
                    />
                  </svg>
                  <span>
                    {startingChat ? "Membuka chat..." : "Chat Penjual"}
                  </span>
                </button>

                {product.umkm_phone && (
                  <a
                    href={formatWhatsAppUrl(product.umkm_phone, product.name)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 w-full h-10 rounded-lg border border-neutral-200 hover:border-tertiary-300 text-neutral-500 hover:text-tertiary-400 font-primary font-semibold text-body-3 inline-flex items-center justify-center gap-2 transition"
                  >
                    <span>
                      Tanya Penjual via WhatsApp ({product.umkm_phone})
                    </span>
                  </a>
                )}

                {/* Info Toko */}
                <div className="mt-8 pt-6 border-t border-neutral-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={product.umkm_logo || defaultStoreImage}
                      alt={product.umkm_name}
                      className="w-12 h-12 rounded-full object-cover border border-neutral-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-body-1 font-bold text-neutral-500 truncate">
                        {product.umkm_name}
                      </p>
                      <p className="text-body-3 text-neutral-400 truncate">
                        {[product.umkm_village, product.umkm_district]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/toko/${encodeURIComponent(product.umkm_slug)}`}
                    className="shrink-0 px-4 py-2 rounded-lg border border-neutral-200 hover:border-primary-400 text-body-3 font-bold text-primary-400 transition"
                  >
                    Kunjungi Toko →
                  </Link>
                </div>
              </div>
            </div>

            {/* Produk Lain Dari Toko Ini */}
            {(loadingRelated || storeProducts.length > 0) && (
              <section className="mt-14 pt-10 border-t border-neutral-200">
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-neutral-500 tracking-tight">
                      Produk Lain Dari Toko Ini
                    </h2>
                    <p className="mt-1 text-body-2 text-neutral-400">
                      Pilihan produk lainnya dari {product.umkm_name}
                    </p>
                  </div>

                  <Link
                    to={`/toko/${encodeURIComponent(product.umkm_slug)}`}
                    className="text-body-2 font-bold text-primary-400 hover:text-primary-500 transition shrink-0"
                  >
                    Lihat Semua →
                  </Link>
                </div>

                {loadingRelated ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-neutral-200 p-3.5 bg-white"
                      >
                        <div className="w-full aspect-square rounded-xl bg-neutral-100" />
                        <div className="mt-3 space-y-2.5">
                          <div className="h-3 bg-neutral-100 rounded w-1/3" />
                          <div className="h-4 bg-neutral-100 rounded w-4/5" />
                          <div className="h-5 bg-neutral-100 rounded w-1/2 mt-3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {storeProducts.map((item) => (
                      <CompactProductCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Ulasan & Rating Produk */}
            <ProductReviews productId={product.id} />

            {/* Kamu Mungkin Juga Suka */}
            {(loadingRelated || relatedProducts.length > 0) && (
              <section className="mt-12 pt-10 border-t border-neutral-200">
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-neutral-500 tracking-tight">
                      Kamu Mungkin Juga Suka
                    </h2>
                    <p className="mt-1 text-body-2 text-neutral-400">
                      {isFallbackRelated
                        ? "Pilihan produk unggulan lainnya di DesaKita"
                        : `Produk pilihan lain di kategori ${product.category_name}`}
                    </p>
                  </div>

                  <Link
                    to={
                      isFallbackRelated
                        ? "/beranda"
                        : `/beranda?category=${encodeURIComponent(product.category_slug)}`
                    }
                    className="text-body-2 font-bold text-primary-400 hover:text-primary-500 transition shrink-0"
                  >
                    {isFallbackRelated
                      ? "Jelajahi Katalog →"
                      : `Jelajahi ${product.category_name} →`}
                  </Link>
                </div>

                {loadingRelated ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-neutral-200 p-3.5 bg-white"
                      >
                        <div className="w-full aspect-square rounded-xl bg-neutral-100" />
                        <div className="mt-3 space-y-2.5">
                          <div className="h-3 bg-neutral-100 rounded w-1/3" />
                          <div className="h-4 bg-neutral-100 rounded w-4/5" />
                          <div className="h-5 bg-neutral-100 rounded w-1/2 mt-3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {relatedProducts.map((item) => (
                      <CompactProductCard key={item.id} item={item} showStore />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
