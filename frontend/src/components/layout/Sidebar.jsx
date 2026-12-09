import React from 'react';
import { NavLink } from 'react-router-dom';
import { getStoredUser } from '../../services/api';

const SidebarMenu = () => {
  const user = getStoredUser();

  const menuItems = [
    { label: 'Beranda', path: '/beranda' },
    { label: 'Toko', path: '/toko' },
    { label: 'Keranjang', path: '/keranjang' },
    { label: 'Pesanan', path: '/pesanan' },
    { label: 'Profil', path: '/profil' },
    { label: 'Pengaturan', path: '/pengaturanumum' },
    ...(user?.role === 'admin'
      ? [{ label: 'Dashboard Admin', path: '/dashboard_admin' }]
      : []),
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 md:sticky md:top-24 bg-neutral-100 rounded-[24px] p-7 shadow-small border border-slate-200/70">
      {/* Header Title */}
      <h2 className="font-primary text-heading-2 font-bold text-primary-500 tracking-tight mb-6">
        Menu
      </h2>

      {/* Navigation List */}
      <nav>
        <ul className="divide-y divide-[#CBD5E1] border-t border-[#CBD5E1]">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `block w-full text-left py-4 text-body-1 text-primary-500 transition-colors duration-150 hover:opacity-75 ${
                    isActive ? 'font-bold' : 'font-normal'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default SidebarMenu;
