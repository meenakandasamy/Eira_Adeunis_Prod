import { ChartArea, ChartBarBig, Settings } from 'lucide-react';

export type SidebarItem = {
  type: 'link' | 'section';
  to?: string;
  label: string;
  icon: React.ReactNode;
  items?: Array<Omit<SidebarItem, 'items' | 'type'>>;
}

export const sidebarItems: Array<SidebarItem> = [
  {
    type: 'link',
    to: '/user/user-config',
    label: 'User Config',
    icon: <Settings size={20} />,
  },
  {
    type: 'link',
    to: '/user/userRole',
    label: 'User Role',
    icon: <Settings size={20} />,
  },
  {
    type: 'section',
    label: 'Configuration',
    icon: <Settings size={16} />,
    items: [
      { to: '/user/errorCode', label: 'Error Code', icon: <Settings size={16} /> },
      { to: '/user/statusConfiguration', label: 'Status Configuration', icon: <Settings size={16} /> },
      { to: '/user/FTPConfiguration', label: 'FTP Configuration', icon: <Settings size={16} /> },
      { to: '/user/EquipmentCategory', label: 'Equipment Category', icon: <Settings size={16} /> },

    ],
  },
  {
    type: 'section',
    label: 'Administration',
    icon: <Settings size={16} />,
    items: [
      { to: '/user/customerConfiguration', label: 'Customer Configuration', icon: <Settings size={16} /> },
      { to: '/user/siteConfiguration', label: 'Site Configuration', icon: <Settings size={16} /> },
      { to: '/user/equipmentDetails', label: 'Equipment Details', icon: <Settings size={16} /> },
      { to: '/user/equipmentConfiguration', label: 'Equipment Configuration', icon: <Settings size={16} /> },
          { to: '/user/standardParameter', label: 'Standard Parameter', icon: <Settings size={16} /> },
    ],
  },
  {
    type: 'section',
    label: 'Analytics',
    icon: <ChartArea size={16} />,
    items: [
      { to: '/analytics/', label: 'Quick Analytics', icon: <ChartBarBig size={16} /> },
    ],
  }
];
