import React, { useState } from 'react';
import { Outlet, createFileRoute, useNavigate, redirect } from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

import packageJson from '../../../package.json';
import Footer from '@/components/footer';
import Sidebar from '@/components/Sidebar/SideBar';
import { Menu, Sun, Moon, RefreshCw } from 'lucide-react';
import { useSidebar } from '@/hooks/useSidebar';
import { useDarkMode } from '@/hooks/useDarkMode';

// ✅ Protect the whole /user/* route tree
export const Route = createFileRoute('/user')({
  beforeLoad: () => {
    const token = sessionStorage.getItem('jwtToken');
    if (!token) {
      throw redirect({ to: '/login' });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { isOpen, toggleSidebar } = useSidebar();
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLogout = () => {
    // ✅ clear both localStorage and sessionStorage to fully log out
    localStorage.removeItem('userToken');
    sessionStorage.clear();
    navigate({ to: '/login' });
  };

  const handleChangepassword=()=>{
     navigate({ to: '/forgotPassword' });
  }
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1); // trigger re-render of all children
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* ----------- HEADER (Full Width) ----------- */}
      <header
        className="w-full h-16 flex items-center justify-between px-4 shadow-md z-30 relative bg-background text-foreground"
        style={{ backgroundColor: 'rgb(83, 189, 189)' }}
      >
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          <button
            id="MobileMenuBtn"
            onClick={toggleSidebar}
            className="text-white p-2 rounded hover:bg-white hover:bg-opacity-20 transition lg:hidden"
          >
            <Menu size={20} />
          </button>

          {/* Desktop Menu Button */}
          <button
            id="menuBtn"
            onClick={toggleSidebar}
            className="text-white p-2 rounded dark:hover:bg-gray-700 hover:bg-white/20 hover:bg-opacity-20 transition hidden lg:flex"
          >
            <Menu size={20} />
          </button>

          {/* Logo */}
          <img
            src={`${import.meta.env.BASE_URL}adeunis_white.png`}
            alt="Logo"
            className="w-[200px] h-[201px]"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Dark/Light Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-white/20 transition"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-white" />
            ) : (
              <Moon className="w-5 h-5 text-white" />
            )}
          </button>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            className="p-2 rounded-full hover:bg-white/20 transition"
          >
            <RefreshCw className="w-5 h-5 text-white" />
          </button>

          {/* Profile Dropdown */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <img
                id="logoutTriggerBtn"
                src="/adeuniseira/logout.jpeg"
                alt="Logout"
                className="h-8 w-8 rounded-full object-cover cursor-pointer"
              />
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                sideOffset={8}
                className="min-w-[150px] rounded-md bg-white shadow-md border text-sm z-[9999]"
              >
                <DropdownMenu.Item
                  id="logoutBtn"
                  className="px-3 py-2 hover:bg-red-100 text-red-600 cursor-pointer"
                  onSelect={handleLogout}
                >
                  Logout
                </DropdownMenu.Item>
                 <DropdownMenu.Item
                                 className="px-3 py-2 hover:bg-red-100 text-red-600 cursor-pointer"
                                 onSelect={handleChangepassword}
                               >
                                Forgot Password
                               </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      {/* ----------- SIDEBAR + CONTENT ----------- */}
      <div className="flex flex-1 bg-gray-50 dark:bg-gray-900 overflow-hidden relative">
        {/* Sidebar */}
        <Sidebar isOpen={isOpen} setIsOpen={toggleSidebar} />

        {/* Content */}
        <div className="flex flex-col flex-1 overflow-y-auto w-full">
          <div className="p-4 lg:p-6 flex-1">
            {/* force re-mount when refreshKey changes */}
            <Outlet key={refreshKey} />
          </div>

          <Footer
            companyName="Adeunis"
            version={packageJson.version}
            links={[
              { label: 'Privacy', href: '#' },
              { label: 'Terms', href: '#' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
