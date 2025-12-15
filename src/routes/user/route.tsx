import React, { useState, useEffect } from 'react';
import {
  Outlet,
  createFileRoute,
  useNavigate,
  redirect,
} from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import packageJson from '../../../package.json';
import Footer from '@/components/footer';
import Sidebar from '@/components/Sidebar/SideBar';
import { Menu, Sun, Moon, RefreshCw } from 'lucide-react';
import { useSidebar } from '@/hooks/useSidebar';
import { useDarkMode } from '@/hooks/useDarkMode';

/* ---------------------------------- */
/* Route Protection */
/* ---------------------------------- */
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
  const [userName, setUserName] = useState('');
  const [customerLogo, setCustomerLogo] = useState<string | null>(
    sessionStorage.getItem('customerLogoPath')
  );

  useEffect(() => {
    const storedUserName = sessionStorage.getItem('userName');
    if (storedUserName) setUserName(storedUserName);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    sessionStorage.clear();
    navigate({ to: '/login' });
  };

  const handleChangePassword = () => {
    navigate({ to: '/resetpassword' });
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-slate-900">
      {/* ---------------------------------- */}
      {/* HEADER */}
      {/* ---------------------------------- */}
      <header
        className="
          w-full h-16 flex items-center justify-between px-4
          shadow-md z-30
          bg-[#2d5475] dark:bg-slate-800
        "
      >
        <div className="flex items-center gap-4">
          {/* Sidebar Toggle */}
          <button
            onClick={toggleSidebar}
            className="text-white p-2 rounded hover:bg-white/20 transition lg:hidden"
          >
            <Menu size={20} />
          </button>

          <button
            onClick={toggleSidebar}
            className="text-white p-2 rounded hover:bg-white/20 transition hidden lg:flex"
          >
            <Menu size={20} />
          </button>

          {/* App Logo */}
          <img
            src={`${import.meta.env.BASE_URL}Webdyn - Solid-White.png`}
            alt="Logo"
            className="h-10"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Customer Logo */}
          {customerLogo && customerLogo !== 'null' && (
            <img
              src={customerLogo}
              className="h-8 w-auto rounded bg-white p-1"
            />
          )}

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-white/20 transition"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-yellow-300" />
            ) : (
              <Moon className="w-5 h-5 text-white" />
            )}
          </button>

          {/* Refresh */}
          <button
            onClick={handleRefresh}
            className="p-2 rounded-full hover:bg-white/20 transition"
          >
            <RefreshCw className="w-5 h-5 text-white" />
          </button>

          {/* Profile Menu */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <div className="flex flex-col items-center cursor-pointer">
                <img
                  src="logout.jpeg"
                  alt="User"
                  className="h-8 w-8 rounded-full object-cover"
                />
                {userName && (
                  <span className="text-white text-xs mt-1">
                    Hi, {userName}
                  </span>
                )}
              </div>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                sideOffset={8}
                className="
                  min-w-[160px] rounded-md shadow-md border text-sm z-[9999]
                  bg-white dark:bg-slate-800
                  text-gray-800 dark:text-slate-200
                  border-gray-200 dark:border-slate-700
                "
              >
                <DropdownMenu.Item
                  onSelect={handleLogout}
                  className="
                    px-3 py-2 cursor-pointer
                    hover:bg-red-100 dark:hover:bg-red-900/40
                    text-red-600
                  "
                >
                  Logout
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  onSelect={handleChangePassword}
                  className="
                    px-3 py-2 cursor-pointer
                    hover:bg-blue-100 dark:hover:bg-slate-700
                  "
                >
                  Change Password
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      {/* ---------------------------------- */}
      {/* SIDEBAR + MAIN CONTENT */}
      {/* ---------------------------------- */}
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={isOpen} setIsOpen={toggleSidebar} />

        <div className="flex flex-col flex-1 overflow-y-auto">
          <main className="p-4 lg:p-6 flex-1">
            <Outlet key={refreshKey} />
          </main>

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
