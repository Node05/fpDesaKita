import React from 'react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Cari nasi uduk, roti panggang...",
  className = "",
}) {
  return (
    <form
      onSubmit={onSubmit}
      className={`w-full ${className}`}
    >
      <div className="relative flex items-center">
        <svg
          className="w-5 h-5 text-primary-500 absolute left-4 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
          />
        </svg>
        <input
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-11 pr-4 py-2 text-sm text-slate-800 placeholder-slate-500 bg-[#DCE3F0] border border-slate-400 rounded-full focus:outline-none focus:ring-2 focus:ring-[#13469E] focus:bg-white transition"
        />
      </div>
    </form>
  );
}