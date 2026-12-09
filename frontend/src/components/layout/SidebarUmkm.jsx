import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard_umkm' },
  { id: 'kelola-toko', label: 'Kelola Toko', to: '/kelolatoko' },
  { id: 'kelola-produk', label: 'Kelola Produk', to: '/dashboard_umkm?tab=produk' },
  { id: 'pesanan-masuk', label: 'Pesanan Masuk', to: '/dashboard_umkm?tab=pesanan' },
  { id: 'saldo-escrow', label: 'Saldo & Escrow', to: '/dashboard_umkm?tab=saldo' },
  { id: 'pengaturan', label: 'Pengaturan', to: '/pengaturan' },
];

export default function SidebarMenu({ activeId: controlledActiveId, onSelect }) {
  const [internalActive, setInternalActive] = useState('dashboard');
  const activeId = controlledActiveId ?? internalActive;

  const handleSelect = (id) => {
    setInternalActive(id);
    onSelect?.(id);
  };

  return (
    <aside className="w-full max-w-[280px] rounded-[28px] bg-[#EEF2F9] px-6 py-8 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.16),0_6px_16px_-4px_rgba(15,23,42,0.08)]">
      <h2 className="px-4 text-[34px] font-bold leading-tight tracking-tight text-[#082567]">
        Menu
      </h2>

      <nav aria-label="Menu sidebar" className="mt-6">
        <ul className="space-y-1.5">
          {MENU_ITEMS.map((item) => {
            const isActive = item.id === activeId;

            return (
              <li key={item.id}>
                <NavLink
                  to={item.to}
                  onClick={() => handleSelect(item.id)}
                  className={`block rounded-2xl px-4 py-3.5 text-[18px] leading-snug transition-colors ${
                    isActive
                      ? 'bg-[#D6E4FA] font-bold text-[#082567]'
                      : 'font-medium text-[#0F296B] hover:bg-[#E1EAF8]'
                  }`}
                >
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}