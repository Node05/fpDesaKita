import React, { useState } from 'react';

const SidebarMenu = () => {
  const [activeMenu, setActiveMenu] = useState('Beranda');

  const menuItems = [
    'Beranda',
    'Toko',
    'Keranjang',
    'Profil',
    'Pengaturan',
  ];

  return (
    <aside className="w-64 bg-neutral-100 rounded-24px p-7 shadow-0_8px_24px_rgba(0,0,0,0.08)] border border-slate-200/70">
      {/* Header Title */}
      <h2 className="text-32px font-bold text-primary-500 tracking-tight mb-6">
        Menu
      </h2>

      {/* Navigation List */}
      <nav>
        <ul className="divide-y divide-neutral-100 border-t border-#CBD5E1">
          {menuItems.map((item) => {
            const isActive = activeMenu === item;
            return (
              <li key={item}>
                <button
                  onClick={() => setActiveMenu(item)}
                  className={`w-full text-left py-4 text-body-1 text-primary-500 transition-colors duration-150 hover:opacity-75 ${
                    isActive ? 'font-bold' : 'font-normal'
                  }`}
                >
                  {item}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default SidebarMenu;