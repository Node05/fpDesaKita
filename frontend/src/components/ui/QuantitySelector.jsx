import React from 'react';

export default function QuantitySelector({
  quantity,
  onIncrease,
  onDecrease,
  min = 1,
  max,
}) {
  const atMax = typeof max === 'number' && Number.isFinite(max) && quantity >= max;

  return (
    <div className="inline-flex items-center justify-between bg-white border border-primary-400 rounded-full px-2 py-1 gap-2.5 shrink-0">
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        className="w-4 h-4 flex items-center justify-center font-primary text-body-3 font-bold text-slate-700 hover:text-primary-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        aria-label="Kurangi jumlah"
      >
        -
      </button>

      <span className="text-body-3 font-primary font-semibold text-slate-900 min-w-[12px] text-center">
        {quantity}
      </span>

      <button
        type="button"
        onClick={onIncrease}
        disabled={atMax}
        className="w-4 h-4 flex items-center justify-center font-primary text-body-3 font-bold text-slate-700 hover:text-primary-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        aria-label="Tambah jumlah"
      >
        +
      </button>
    </div>
  );
}