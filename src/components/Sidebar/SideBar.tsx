import React from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { sidebarItems } from './MenuItems';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (value: boolean | ((prev: boolean) => boolean)) => void;
}

// 🔑 Utility: Recursively filter sidebar items based on accessMap
// 🔑 Utility: Recursively filter sidebar items based on accessMap
function filterSidebarItems(
  items: typeof sidebarItems,
  accessMap: Record<string, boolean>
): typeof sidebarItems {
  return items
    .map(item => {
      if (item.type === "link") {
        // direct link check
        return accessMap[item.id] ? item : null;
      }

      if (item.type === "section") {
        // check sub-items
        const filteredChildren = (item.items || [])
          .map(subItem => (accessMap[subItem.id] ? subItem : null))
          .filter(Boolean);

        // keep section only if at least one child is allowed
        return filteredChildren.length > 0 ? { ...item, items: filteredChildren } : null;
      }

      return null;
    })
    .filter(Boolean) as typeof sidebarItems;
}


export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({});
  const navigate = useNavigate();
  const routerState = useRouterState(); 
  const currentPath = routerState.location.pathname; // active path

  // 🔑 Session-based permissions
  const sessionDatas = JSON.parse(sessionStorage.getItem('session') || '[]');
 const sessionData=sessionDatas?.userMapDetails;
  
  const accessMap: Record<string, boolean> = sessionData.reduce(
    (acc: Record<string, boolean>, curr: any) => {
      acc[curr.activityName] = curr.view === 1; // grant access only if view=1
      return acc;
    },
    {}
  );

  // Filtered items
  const filteredSidebarItems = filterSidebarItems(sidebarItems, accessMap);
  console.log(filteredSidebarItems,"filteredSidebarItems");
  

  // Toggle section open/close
  const toggleSection = (label: string) => {
    setOpenSections(prev => ({ ...prev, [label]: !prev[label] }));
  };

  // Close sidebar (mobile)
  const closeSidebar = () => setIsOpen(false);

  return (
    <aside
      className={`fixed lg:relative top-0 left-0 h-full z-[999] bg-[#969696] text-white transition-all duration-300 flex flex-col
        ${isOpen ? 'w-64' : 'w-16'} 
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
    >
      {/* Mobile Close Button */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700 lg:hidden">
        <h2 className="text-lg font-semibold">Menu</h2>
        {isOpen && (
          <button
            id="closeSidebarBtn"
            type="button"
            onClick={closeSidebar}
            className="p-2 rounded-md hover:bg-gray-700 transition-colors"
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
                className={`w-full flex items-center gap-2 
                  ${isActive ? 'bg-teal-600 text-white' : 'bg-[rgb(5,134,142)] text-white'} 
                  hover:bg-[rgb(73,169,169)] hover:text-white 
                  px-2 py-2 text-sm lg:text-base`}
              >
                {item.icon && <item.icon size={16} />}
                {isOpen && <span className="truncate">{item.label}</span>}
              </Button>
            );
          }

          // Section with nested items
          const isOpenSection = openSections[item.label] ?? false;
          return (
            <div key={idx} className="space-y-1">
              <button
                id={`${item.id}Btn`}
                onClick={() => toggleSection(item.label)}
                className="flex w-full justify-between items-center px-2 py-2 bg-[rgb(5,134,142)] rounded hover:bg-[rgb(4,114,121)] transition text-sm lg:text-base"
              >
                <div className="flex items-center gap-2">
                  {item.icon && <item.icon size={16} />}
                  {isOpen && <span className="truncate">{item.label}</span>}
                </div>
                {isOpen && (
                  <ChevronDown
                    size={16}
                    className={`transition-transform ${isOpenSection ? 'rotate-180' : 'rotate-0'}`}
                  />
                )}
              </button>

              {/* Sub-menu */}
              {isOpenSection && isOpen && (
                <div className="ml-4 mt-1 space-y-1 text-sm">
                  {item.items!.map((subItem, subIdx) => {
                    const isSubActive = currentPath === subItem.to;
                    return (
                      <button
                        id={`${subItem.id}Btn`}
                        key={subIdx}
                        onClick={() => {
                          navigate({ to: subItem.to });
                          if (window.innerWidth < 1024) closeSidebar();
                        }}
                        className={`flex items-center gap-2 w-full text-left px-2 py-1 rounded transition text-xs lg:text-sm 
                          ${isSubActive ? 'bg-teal-600 text-white' : 'hover:bg-teal-700'}`}
                      >
                        {subItem.icon && <subItem.icon size={16} />}
                        <div className="flex flex-col overflow-hidden">
                          <span className="truncate" title={subItem.label}>
                            {subItem.label}
                          </span>
                          {subItem.sublabel && (
                            <span className="truncate text-gray-300" title={subItem.sublabel}>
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
