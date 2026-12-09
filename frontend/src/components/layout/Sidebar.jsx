import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

const MENU_ITEMS = [
  { id: 'beranda', label: 'Beranda', to: '/beranda' },
  { id: 'toko', label: 'Toko', to: '/toko' },
  { id: 'keranjang', label: 'Keranjang', to: '/keranjang' },
  { id: 'pesanan', label: 'Pesanan', to: '/pesanan' },
  { id: 'profil', label: 'Profil', to: '/profil' },
  { id: 'pengaturan', label: 'Pengaturan', to: '/pengaturan' },
];

export default function SidebarMenu({ activeId: controlledActiveId, onSelect }) {
  const [internalActive, setInternalActive] = useState('beranda');
  const activeId = controlledActiveId ?? internalActive;

  const handleClick = (id) => {
    setInternalActive(id);
    onSelect?.(id);
  };

  return (
    <aside className="w-full max-w-[280px] rounded-[28px] bg-[#EEF2F9] px-6 py-8 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.16),0_6px_16px_-4px_rgba(15,23,42,0.08)]">
      <h2 className="px-4 text-[34px] font-bold leading-tight tracking-tight text-[#082567]">
        Menu
      </h2>

      <nav aria-label="Menu navigasi" className="mt-6">
        <ul className="space-y-1.5">
          {MENU_ITEMS.map((item) => {
            const isActive = item.id === activeId;

            return (
              <li key={item.id}>
                <NavLink
                  to={item.to}
                  onClick={() => handleClick(item.id)}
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