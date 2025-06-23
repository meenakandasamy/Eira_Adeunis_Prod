import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ChevronDown, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import Footer from '@/components/footer' // Make sure path is correct

export const Route = createFileRoute('/user')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()
  const [configOpen, setConfigOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="group w-16 hover:w-64 bg-gray-800 text-white p-4 space-y-4 transition-all duration-300 ease-in-out overflow-hidden">
        <h2 className="text-xl font-bold mb-4 whitespace-nowrap hidden group-hover:block">
          User Panel
        </h2>

        {/* User Config Button */}
        <Button
          onClick={() => navigate({ to: '/user/user-config' })}
          className="w-full justify-start bg-teal-600 text-white hover:bg-teal-700"
        >
          <Settings size={20} className="mr-2" />
          <span className="hidden group-hover:inline">User Config</span>
        </Button>
{/* Configuration Section */}
<div>
  <button
    onClick={() => setConfigOpen(!configOpen)}
    className="flex w-full justify-between items-center px-2 py-2 mt-4 bg-teal-600 rounded hover:bg-teal-700 transition"
  >
    <span className="hidden group-hover:inline">Configuration</span>
    <ChevronDown
      size={16}
      className={`ml-auto transition-transform duration-200 ${configOpen ? 'rotate-180' : 'rotate-0'}`}
    />
  </button>

  {configOpen && (
    <div className="ml-4 mt-2 space-y-2 text-sm hidden group-hover:block">
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Standard Parameter</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Block Map</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Error Configuration</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Expected Data</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Inverter Status</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Currency</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Status</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Equipment Category</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Formula</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Equipment Type Configuration</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Downtime</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Cumulative</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Manufacturer</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Daily Generation</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Subscription Master</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">FTP Configuration</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">DEF Configuration</button>
    </div>
  )}
</div>

{/* Administration Section */}
<div>
  <button
    onClick={() => setAdminOpen(!adminOpen)}
    className="flex w-full justify-between items-center px-2 py-2 mt-4 bg-teal-600 rounded hover:bg-teal-700 transition"
  >
    <span className="hidden group-hover:inline">Administration</span>
    <ChevronDown
      size={16}
      className={`ml-auto transition-transform duration-200 ${adminOpen ? 'rotate-180' : 'rotate-0'}`}
    />
  </button>

  {adminOpen && (
    <div className="ml-4 mt-2 space-y-2 text-sm hidden group-hover:block">
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Company Configuration</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Customer Configuration</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Site Configuration</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Equipment Details</button>
      <button className="w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition">Equipment Configuration</button>
    </div>
  )}
</div>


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
                  onSelect={() => {
                    console.log('Signing out...')
                  }}
                >
                  Sign Out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>

        {/* Main Routed Content */}
        <div className="flex-1 p-6">
          <Outlet />
        </div>

        {/* Footer stays within main content */}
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
  )
}
