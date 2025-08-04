import React from 'react';
import { Outlet, createFileRoute, useNavigate } from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import packageJson from '../../../package.json';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Footer from '@/components/footer';
import Sidebar from '@/components/Sidebar/SideBar';
import { Menu } from 'lucide-react';

export const Route = createFileRoute('/user')({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(true);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    navigate({ to: '/login' });
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* ----------- HEADER (Full Width) ----------- */}
<header
  className="w-full h-16 flex items-center justify-between px-4 shadow-md"
  style={{ backgroundColor: "rgb(83, 189, 189)" }}
>
          <div className="flex items-center gap-4">
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="text-teal-600 p-2 rounded hover:bg-gray-200 transition"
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

      {/* ----------- SIDEBAR + CONTENT ----------- */}
      <div className="flex flex-1 bg-gray-50 overflow-hidden">
        {/* Sidebar (Fixed Left) */}
        <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* Content (Scrollable) */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="p-6 flex-1">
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
