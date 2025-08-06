
import React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { sidebarItems } from './MenuItems';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (value: boolean | ((prev: boolean) => boolean)) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  // Toggle sub-menu sections
  const toggleSection = (label: string) => {
    setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  // Close sidebar on mobile when clicking outside
  const handleBackdropClick = () => {
    setIsOpen(false);
  };

  // Close sidebar function
  const closeSidebar = () => {
    setIsOpen(false);
  };
console.log(isOpen, "isOpen");

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={handleBackdropClick}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={`fixed lg:relative top-0 left-0 h-full z-50 bg-gray-800 text-white transition-all duration-300 flex flex-col
          ${isOpen ? 'w-64' : 'w-16'} 
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Mobile Close Button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 lg:hidden">
          <h2 className="text-lg font-semibold">Menu</h2>
          {isOpen && (
          <button
            onClick={closeSidebar}
            className="p-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            <X size={20} />
          </button>)}
        </div>
    
        {/* Sidebar Items */}
        <nav className="flex-1 space-y-2 p-4 lg:p-4">
          {sidebarItems.map((item, idx) => {
            if (item.type === 'link') {
              return (
                <Button
                  key={idx}
                  variant="ghost"
                  onClick={() => {
                    navigate({ to: item.to });
                    // Close sidebar on mobile after navigation
                    if (window.innerWidth < 1024) {
                      closeSidebar();
                    }
                  }}
                  className="w-full flex items-center gap-2 bg-[rgb(83,189,189)] text-white hover:bg-[rgb(73,169,169)] px-2 py-2 text-sm lg:text-base"
                >
                  {item.icon}
                  {isOpen && <span className="truncate">{item.label}</span>}
                </Button>
              );
            } else {
              const isOpenSection = openSections[item.label] ?? false;
              return (
                <div key={idx} className="space-y-1">
                  <button
                    onClick={() => toggleSection(item.label)}
                    className="flex w-full justify-between items-center px-2 py-2 bg-[rgb(83,189,189)] rounded hover:bg-[rgb(73,169,169)] transition text-sm lg:text-base"
                  >
                    <div className="flex items-center gap-2">
                      {item.icon}
                      {isOpen && <span className="truncate">{item.label}</span>}
                    </div>
                    {isOpen && (
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          isOpenSection ? 'rotate-180' : 'rotate-0'
                        }`}
                      />
                    )}
                  </button>

                  {/* Sub-menu */}
                  {isOpenSection && isOpen && (
                    <div className="ml-4 mt-1 space-y-1 text-sm">
                      {item.items!.map((subItem, subIdx) => (
                        <button
                          key={subIdx}
                          onClick={() => {
                            navigate({ to: subItem.to });
                            // Close sidebar on mobile after navigation
                            if (window.innerWidth < 1024) {
                              closeSidebar();
                            }
                          }}
                          className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition text-xs lg:text-sm"
                        >
                          {subItem.icon}
                          <span className="truncate">{subItem.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
          })}
        </nav>
      </aside>
    </>
  );
}
