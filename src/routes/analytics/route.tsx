import React from 'react';
import { Outlet, createFileRoute, useNavigate } from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Menu } from 'lucide-react';
import packageJson from '../../../package.json';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Footer from '@/components/footer';
import Sidebar from '@/components/Sidebar/SideBar';
import { useSidebar } from '@/hooks/useSidebar';

export const Route = createFileRoute('/analytics')({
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
      {/* ----------- HEADER ----------- */}
      <header className="w-full h-16 bg-gray-800 text-white flex items-center justify-between px-4 shadow-md z-30 relative">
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

          {/* Webdyn Logo - Always Visible */}
          <img
            src={`${import.meta.env.BASE_URL}Webdyn.png`}
            alt="Webdyn Logo"
            className="h-8"
          />
        </div>

        {/* Avatar and Adeunis Logo */}
        <div className="flex items-center gap-4">
          <img
            src={`${import.meta.env.BASE_URL}adeunis.jpeg`}
            alt="Adeunis Logo"
            className="h-10"
          />

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                <AvatarFallback>DK</AvatarFallback>
              </Avatar>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                sideOffset={8}
                className="min-w-[150px] rounded-md bg-white shadow-md border text-sm z-50"
              >
                <DropdownMenu.Item className="px-3 py-2 hover:bg-gray-100 cursor-pointer">
                  Admin
                </DropdownMenu.Item>
                <DropdownMenu.Item className="px-3 py-2 hover:bg-gray-100 cursor-pointer">
                  Profile
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />
                <DropdownMenu.Item
                  className="px-3 py-2 hover:bg-red-100 text-red-600 cursor-pointer"
                  onSelect={handleLogout}
                >
                  Sign Out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      {/* ----------- SIDEBAR + MAIN CONTENT ----------- */}
      <div className="flex flex-1 bg-gray-50 overflow-hidden relative">
        <Sidebar isOpen={isOpen} setIsOpen={toggleSidebar} />

        {/* Main Content */}
        <div className="flex flex-col flex-1 justify-between w-full">
          <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
            <Outlet />
          </div>

          {/* Footer */}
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
