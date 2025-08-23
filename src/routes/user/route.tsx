import React from 'react';
import { Outlet, createFileRoute, useNavigate } from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import packageJson from '../../../package.json';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Footer from '@/components/footer';
import Sidebar from '@/components/Sidebar/SideBar';
import { Menu } from 'lucide-react';
import { useSidebar } from '@/hooks/useSidebar';

export const Route = createFileRoute('/user')({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { isOpen, toggleSidebar } = useSidebar();

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    navigate({ to: '/login' });
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* ----------- HEADER (Full Width) ----------- */}
      <header
        className="w-full h-16 flex items-center justify-between px-4 shadow-md z-30 relative"
        style={{ backgroundColor: "rgb(83, 189, 189)" }}
      >
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button - Only visible on mobile */}
          <button
            onClick={toggleSidebar}
            className="text-white p-2 rounded hover:bg-white hover:bg-opacity-20 transition lg:hidden"
          >
            <Menu size={20} />
          </button>

          {/* Desktop Toggle Button - Only visible on desktop */}
          <button
            onClick={toggleSidebar}
            className="text-white p-2 rounded hover:bg-white hover:bg-opacity-20 transition hidden lg:flex"
          >
            <Menu size={20} />
          </button>

          <img
            src={`${import.meta.env.BASE_URL}adeunis_white.png`}
            alt="Logo"
            className="w-[200px] h-[201px]"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* <img
            src={`${import.meta.env.BASE_URL}adeunis.jpeg`}
            alt="Adeunis Logo"
            className="h-10"
          /> */}

          <DropdownMenu.Root>
       <DropdownMenu.Trigger asChild>
   <img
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
      className="px-3 py-2 hover:bg-red-100 text-red-600 cursor-pointer"
      onSelect={handleLogout}
    >
      Log                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           c:\Users\meena\Downloads\Project_Issues.xlsx Out
    </DropdownMenu.Item>
  </DropdownMenu.Content>
</DropdownMenu.Portal>

          </DropdownMenu.Root>
        </div>
      </header>

      {/* ----------- SIDEBAR + CONTENT ----------- */}
      <div className="flex flex-1 bg-gray-50 overflow-hidden relative">
        {/* Sidebar */}
        <Sidebar isOpen={isOpen} setIsOpen={toggleSidebar} />

        {/* Content (Scrollable) */}
        <div className="flex flex-col flex-1 overflow-y-auto w-full">
          <div className="p-4 lg:p-6 flex-1">
            <Outlet />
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
