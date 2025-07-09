import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Users,             // 👥 User Configuration
  ShieldCheck,       // 🛡️ User Role Configuration
  Settings,          // ⚙️ General Configuration
  Bug,               // 🐞 Error Code
  ToggleLeft,        // 🔘 Status Configuration
  ServerCog,         // 💾 FTP Configuration
  KeyRound,          // 🔑 Administration
  Building,          // 🏢 Customer Configuration
  MapPin,            // 📍 Site Configuration
  Cpu,               // 🧠 Equipment Details
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import Footer from '@/components/footer';

export const Route = createFileRoute('/user')({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const [configOpen, setConfigOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    navigate({ to: '/login' });
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-16'
        } bg-gray-800 text-white p-4 transition-all duration-300 ease-in-out overflow-hidden flex flex-col justify-between`}
      >
        {/* Sidebar Top Content */}
        <div className="space-y-4">
          {/* Toggle Button + Title */}
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="text-white p-1 rounded hover:bg-gray-700 transition"
            >
              {isSidebarOpen ? (
                <ChevronLeft size={20} />
              ) : (
                <ChevronRight size={20} />
              )}
            </button>
            <h2
              className={`text-xl font-bold whitespace-nowrap transition-opacity duration-200 ${
                isSidebarOpen ? 'opacity-100' : 'opacity-0'
              }`}
            >
              User Panel
            </h2>
          </div>

          {/* User Config */}
          <Button
            onClick={() => navigate({ to: '/user/user-config' })}
            className="w-full flex items-center gap-2 bg-teal-600 text-white hover:bg-teal-700 px-2 py-2"
          >
            <Users size={20} />
            {isSidebarOpen && <span>User Config</span>}
          </Button>

          {/* User Role */}
          <Button
            onClick={() => navigate({ to: '/user/userRole' })}
            className="w-full flex items-center gap-2 bg-teal-600 text-white hover:bg-teal-700 px-2 py-2"
          >
            <ShieldCheck size={20} />
            {isSidebarOpen && <span>User Role</span>}
          </Button>

          {/* Configuration Section */}
          <div>
            <button
              onClick={() => setConfigOpen(!configOpen)}
              className="flex w-full justify-between items-center px-2 py-2 mt-4 bg-teal-600 rounded hover:bg-teal-700 transition"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} />
                {isSidebarOpen && <span>Configuration</span>}
              </div>
              {isSidebarOpen && (
                <ChevronDown
                  size={16}
                  className={`ml-auto transition-transform duration-200 ${
                    configOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              )}
            </button>

            {configOpen && isSidebarOpen && (
              <div className="ml-4 mt-2 space-y-2 text-sm">
                <button
                  onClick={() => navigate({ to: '/user/errorCode' })}
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <Bug size={16} />
                  <span>Error Code</span>
                </button>
                <button
                  onClick={() => navigate({ to: '/user/statusConfiguration' })}
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <ToggleLeft size={16} />
                  <span>Status Configuration</span>
                </button>
                <button
                  onClick={() => navigate({ to: '/user/FTPConfiguration' })}
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <ServerCog size={16} />
                  <span>FTP Configuration</span>
                </button>
              </div>
            )}
          </div>

          {/* Administration Section */}
          <div>
            <button
              onClick={() => setAdminOpen(!adminOpen)}
              className="flex w-full justify-between items-center px-2 py-2 mt-4 bg-teal-600 rounded hover:bg-teal-700 transition"
            >
              <div className="flex items-center gap-2">
                <KeyRound size={16} />
                {isSidebarOpen && <span>Administration</span>}
              </div>
              {isSidebarOpen && (
                <ChevronDown
                  size={16}
                  className={`ml-auto transition-transform duration-200 ${
                    adminOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              )}
            </button>

            {adminOpen && isSidebarOpen && (
              <div className="ml-4 mt-2 space-y-2 text-sm">
                <button
                  onClick={() =>
                    navigate({ to: '/user/customerConfiguration' })
                  }
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <Building size={16} />
                  <span>Customer Configuration</span>
                </button>
                <button
                  onClick={() => navigate({ to: '/user/siteConfiguration' })}
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <MapPin size={16} />
                  <span>Site Configuration</span>
                </button>
                <button
                  onClick={() => navigate({ to: '/user/equipmentDetails' })}
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <Cpu size={16} />
                  <span>Equipment Details</span>
                </button>
                <button
                  onClick={() =>
                    navigate({ to: '/user/equipmentConfiguration' })
                  }
                  className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                >
                  <Settings size={16} />
                  <span>Equipment Configuration</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Bottom Placeholder (optional for spacing) */}
        <div />
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 bg-gray-50 min-h-screen justify-between">
        {/* Top bar */}
        <div className="flex justify-end items-center p-2">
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

        {/* Routed Content */}
        <div className="flex-1 p-6">
          <Outlet />
        </div>

        {/* Footer */}
        <Footer
          companyName="Adeunis"
          version="1.0.0"
          links={[
            { label: 'Privacy', href: '#' },
            { label: 'Terms', href: '#' },
          ]}
        />
      </div>
    </div>
  );
}
