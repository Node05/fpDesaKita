import React from 'react';
import Navbar from './Navbar';
import SidebarMenu from './Sidebar';

export default function UserLayout({
  banner,
  onSearch,
  searchPlaceholder = 'Cari beras organik, jagung pipil, bibit kacang...',
  children,
}) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar
        isLoggedIn={true}
        searchPlaceholder={searchPlaceholder}
        onSearch={onSearch}
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {banner && <div className="mb-8">{banner}</div>}

        <div className="flex flex-col md:flex-row items-start gap-6">
          <SidebarMenu />
          <main className="flex-1 w-full min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}