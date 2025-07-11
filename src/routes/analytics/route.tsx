import { Outlet, createFileRoute, useNavigate } from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import packageJson from '../../../package.json';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Footer from '@/components/footer';
import Sidebar from '@/components/Sidebar/SideBar';
import { HashBreadcrumbs } from '@/components/Sidebar/BreadCrumb';

export const Route = createFileRoute('/analytics')({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    navigate({ to: '/login' });
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <Sidebar />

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
        <div className="flex flex-1 p-6 flex-col">
          <HashBreadcrumbs />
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
  );
}
