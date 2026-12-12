import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const Icons = {
  Home: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Store: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h18l-1.5-4h-15L3 7z" />
      <path d="M4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7" />
      <path d="M9 21v-6h6v6" />
    </svg>
  ),
  Cart: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  ),
  Clipboard: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="13" y2="16" />
    </svg>
  ),
  User: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Settings: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
};

const MENU_ITEMS = [
  { id: 'beranda', label: 'Beranda', to: '/beranda', icon: Icons.Home },
  { id: 'toko', label: 'Toko', to: '/toko', icon: Icons.Store },
  { id: 'keranjang', label: 'Keranjang', to: '/keranjang', icon: Icons.Cart },
  { id: 'pesanan', label: 'Pesanan', to: '/pesanan', icon: Icons.Clipboard },
  { id: 'profil', label: 'Profil', to: '/profil', icon: Icons.User },
  { id: 'pengaturan', label: 'Pengaturan', to: '/pengaturan', icon: Icons.Settings },
];

export default function SidebarMenu({ activeId: controlledActiveId, onSelect }) {
  const { pathname } = useLocation();
  const [internalActive, setInternalActive] = useState('beranda');

  const routeActiveId =
    MENU_ITEMS.find(
      (item) =>
        pathname === item.to ||
        (item.id === 'pengaturan' && pathname === '/pengaturanumum') ||
        (item.to !== '/pengaturan' && pathname.startsWith(`${item.to}/`))
    )?.id ?? null;

  const activeId = controlledActiveId ?? routeActiveId ?? internalActive;

  const handleClick = (id) => {
    setInternalActive(id);
    onSelect?.(id);
  };

  return (
    <aside className="w-full md:w-[264px] shrink-0 md:sticky md:top-24 md:self-start rounded-[28px] bg-[#EEF2F9] px-6 py-8 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.16),0_6px_16px_-4px_rgba(15,23,42,0.08)]">
      <h2 className="px-4 text-[34px] font-bold leading-tight tracking-tight text-[#082567]">
        Menu
      </h2>

      <nav aria-label="Menu navigasi" className="mt-6">
        <ul className="space-y-1.5">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;

            return (
              <li key={item.id}>
                <NavLink
                  to={item.to}
                  onClick={() => handleClick(item.id)}
                  className={`flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-[18px] leading-snug transition-colors ${
                    isActive
                      ? 'bg-[#D6E4FA] font-bold text-[#082567]'
                      : 'font-medium text-[#0F296B] hover:bg-[#E1EAF8]'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-colors ${
                      isActive ? 'text-[#082567]' : 'text-[#0F296B]/80'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
