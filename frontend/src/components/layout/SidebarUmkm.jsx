import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const Icons = {
  LayoutGrid: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  Store: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h18l-1.5-4h-15L3 7z" />
      <path d="M4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7" />
      <path d="M9 21v-6h6v6" />
    </svg>
  ),
  Package: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  ClipboardList: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="13" y2="16" />
    </svg>
  ),
  Wallet: ({ className = 'h-5 w-5' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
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
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard_umkm', icon: Icons.LayoutGrid },
  { id: 'kelola-toko', label: 'Kelola Toko', to: '/kelolatoko', icon: Icons.Store },
  { id: 'kelola-produk', label: 'Kelola Produk', to: '/kelolaproduk', icon: Icons.Package },
  { id: 'pesanan-masuk', label: 'Pesanan Masuk', to: '/dashboard_umkm?tab=pesanan', icon: Icons.ClipboardList },
  { id: 'saldo-escrow', label: 'Saldo & Escrow', to: '/dashboard_umkm?tab=saldo', icon: Icons.Wallet },
  { id: 'pengaturan', label: 'Pengaturan', to: '/pengaturan', icon: Icons.Settings },
];

function resolveActiveMenuId(pathname, search) {
  const params = new URLSearchParams(search);
  const currentTab = params.get('tab');

  if (pathname === '/kelolatoko') return 'kelola-toko';
  if (pathname === '/kelolaproduk') return 'kelola-produk';
  if (pathname === '/pengaturan') return 'pengaturan';

  if (pathname === '/dashboard_umkm') {
    if (currentTab === 'produk') return 'kelola-produk';
    if (currentTab === 'pesanan') return 'pesanan-masuk';
    if (currentTab === 'saldo') return 'saldo-escrow';
    return 'dashboard';
  }

  return null;
}

export default function SidebarMenu({ activeId: controlledActiveId, onSelect }) {
  const { pathname, search } = useLocation();
  const [internalActive, setInternalActive] = useState('dashboard');

  const routeActiveId = resolveActiveMenuId(pathname, search);
  const activeId = controlledActiveId ?? routeActiveId ?? internalActive;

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
            const Icon = item.icon;
            const isActive = item.id === activeId;

            return (
              <li key={item.id}>
                <NavLink
                  to={item.to}
                  onClick={() => handleSelect(item.id)}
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