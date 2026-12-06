import React from 'react';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];

  if (currentPage > 3) {
    pages.push('...');
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push('...');
  }

  pages.push(totalPages);
  return pages;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
}) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="mt-8 pt-6 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 font-primary">
      <p className="text-body-3 text-neutral-400">
        Menampilkan <span className="font-semibold text-neutral-500">{startItem}–{endItem}</span> dari{' '}
        <span className="font-semibold text-neutral-500">{totalItems}</span> produk
      </p>

      <nav aria-label="Navigasi halaman" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Halaman sebelumnya"
          className="h-9 px-3 rounded-lg border border-neutral-200 bg-white text-body-3 font-semibold text-neutral-500 hover:border-primary-400 hover:text-primary-400 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          ‹ Sebelumnya
        </button>

        {pages.map((page, idx) =>
          page === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="w-9 h-9 flex items-center justify-center text-body-3 text-neutral-400 select-none"
            >
              …
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={page === currentPage ? 'page' : undefined}
              className={`w-9 h-9 rounded-lg text-body-3 font-bold transition cursor-pointer ${
                page === currentPage
                  ? 'bg-primary-400 text-white border border-primary-400'
                  : 'bg-white text-neutral-500 border border-neutral-200 hover:border-primary-400 hover:text-primary-400'
              }`}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Halaman berikutnya"
          className="h-9 px-3 rounded-lg border border-neutral-200 bg-white text-body-3 font-semibold text-neutral-500 hover:border-primary-400 hover:text-primary-400 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          Berikutnya ›
        </button>
      </nav>
    </div>
  );
}
