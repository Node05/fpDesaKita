import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import QuantitySelector from './QuantitySelector';

export default function ProductCard({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    onAddToCart?.(product, quantity);
    setQuantity(1);
  };

  const detailPath = product.slug ? `/produk/${encodeURIComponent(product.slug)}` : '#';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition p-3.5 flex flex-col justify-between">
      {/* Bagian Atas: Foto & Nama Produk */}
      <div>
        <Link
          to={detailPath}
          className="block w-full aspect-square rounded-xl overflow-hidden bg-slate-100"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </Link>

        <Link to={detailPath} className="block">
          <h3 className="mt-3 text-body-2 font-primary font-bold text-slate-900 hover:text-primary-400 transition line-clamp-2 min-h-[36px]">
            {product.name}
          </h3>
        </Link>
      </div>

      {/* Bagian Bawah: Harga + Aksi Keranjang */}
      <div className="mt-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-body-1 font-primary font-extrabold text-primary-400">
            Rp {Number(product.price || 0).toLocaleString('id-ID')}
          </span>
          <span className="text-body-3 font-primary text-slate-400">
            /{product.unit || 'pcs'}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <QuantitySelector
            quantity={quantity}
            onDecrease={() => setQuantity((prev) => Math.max(1, prev - 1))}
            onIncrease={() => setQuantity((prev) => prev + 1)}
          />

          <Button
            variant="primary"
            onClick={handleAdd}
            className="px-3! py-1.5! text-body-3! flex items-center justify-center gap-1.5 flex-1"
          >
            <svg
              className="w-3.5 h-3.5 shrink-0"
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
            <span>Keranjang</span>
          </Button>
        </div>
      </div>
    </div>
  );
}