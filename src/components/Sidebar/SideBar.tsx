import React from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { sidebarItems } from './MenuItems';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (value: boolean | ((prev: boolean) => boolean)) => void;
}

function filterSidebarItems(
  items: typeof sidebarItems,
  accessMap: Record<string, boolean>
): typeof sidebarItems {
  return items
    .map(item => {
      if (item.type === 'link') {
        return accessMap[item.id] ? item : null;
      }

      if (item.type === 'section') {
        const filteredChildren = (item.items || [])
          .map(subItem => {
            // Always show Expected Data menu item inside sections
            if (subItem.id === 'expectedData') {
              return subItem;
            }
            return accessMap[subItem.id] ? subItem : null;
          })
          .filter(Boolean);

        return filteredChildren.length > 0
          ? { ...item, items: filteredChildren }
          : null;
      }

      return null;
    })
    .filter(Boolean) as typeof sidebarItems;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>(
    {}
  );
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  // 🔑 Session-based permissions
  const sessionDatas = JSON.parse(sessionStorage.getItem('session') || '[]');
  const sessionData = sessionDatas?.userMapDetails || [];

  const accessMap: Record<string, boolean> = sessionData.reduce(
    (acc: Record<string, boolean>, curr: any) => {
      acc[curr.activityName] = curr.view === 1;
      return acc;
    },
    {}
  );

  const filteredSidebarItems = filterSidebarItems(
    sidebarItems,
    accessMap
  );

  const toggleSection = (label: string) => {
    setOpenSections(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const closeSidebar = () => setIsOpen(false);

  return (
    <aside
      className={`fixed lg:relative top-0 left-0 h-full z-[999]
        bg-white dark:bg-slate-900
        text-[#2d5475] dark:text-slate-200
        transition-all duration-300 flex flex-col
        ${isOpen ? 'w-64' : 'w-16'}
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Mobile Close Button */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700 lg:hidden">
        <h2 className="text-lg font-semibold">Menu</h2>
        {isOpen && (
          <button
            type="button"
            onClick={closeSidebar}
            className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-slate-700 transition"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Sidebar Items */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {filteredSidebarItems.map((item, idx) => {
          if (item.type === 'link') {
            const isActive = currentPath === item.to;

            return (
              <Button
                key={idx}
                id={`${item.id}Btn`}
                variant="ghost"
                onClick={() => {
                  navigate({ to: item.to });
                  if (window.innerWidth < 1024) closeSidebar();
                }}
                className={`font-normal w-full flex items-center rounded-lg
                  ${isOpen ? 'justify-start px-3 gap-2' : 'justify-center'}
                  px-2 py-2 text-sm lg:text-base transition
                  ${
                    isActive
                      ? 'bg-[#77bebe] text-white'
                      : 'bg-[#2d5475] dark:bg-slate-800 text-white'
                  }
                  hover:bg-[#77bebe] dark:hover:bg-[#77bebe] hover:text-white
                `}
              >
                {item.icon && <item.icon size={16} />}
                {isOpen && <span className="truncate">{item.label}</span>}
              </Button>
            );
          }

          // Section
          const isOpenSection = openSections[item.label] ?? false;

          return (
            <div key={idx} className="space-y-1">
              <button
                id={`${item.id}Btn`}
                onClick={() => toggleSection(item.label)}
                className={`w-full flex items-center rounded-lg
                  ${isOpen ? 'justify-between px-3' : 'justify-center p-3'}
                  bg-[#2d5475] dark:bg-slate-800
                  text-white
                  hover:bg-[#77bebe] dark:hover:bg-[#77bebe]
                  py-2 text-sm lg:text-base transition
                `}
              >
                <div className="flex items-center">
                  {item.icon && (
                    <item.icon size={16} className={isOpen ? 'mr-2' : ''} />
                  )}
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
                <div className="ml-4 mt-1 space-y-1">
                  {item.items!.map((subItem, subIdx) => {
                    const isSubActive =
                      currentPath === subItem.to;

                    return (
                      <button
                        key={subIdx}
                        id={`${subItem.id}Btn`}
                        onClick={() => {
                          navigate({ to: subItem.to });
                          if (window.innerWidth < 1024) closeSidebar();
                        }}
                        className={`flex items-center gap-2 w-full text-left
                          px-2 py-1 rounded-md transition
                          text-xs lg:text-sm
                          ${
                            isSubActive
                              ? 'bg-[#77bebe] text-white'
                              : 'hover:bg-[#77bebe] dark:hover:bg-[#77bebe] hover:text-white'
                          }
                        `}
                      >
                        {subItem.icon && (
                          <subItem.icon size={14} />
                        )}
                        <div className="flex flex-col overflow-hidden">
                          <span className="truncate">
                            {subItem.label}
                          </span>
                          {subItem.sublabel && (
                            <span className="truncate opacity-80">
                              {subItem.sublabel}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
