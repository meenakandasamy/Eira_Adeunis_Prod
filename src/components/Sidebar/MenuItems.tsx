import {
  Bug,
  Building,
  ChartArea,
  ChartBarBig,
  Cpu,
  Hammer,
  KeyRound,
  LayoutDashboard,
  MapPin,
  ServerCog,
  ShieldCheck,
  OctagonAlert,
  SlidersHorizontal,
  Factory,
  AlarmClock,
  FileText,
  Eye,
  ToggleLeft, Users, Wrench, Upload, File,FolderKanban 
} from 'lucide-react';

export type SidebarItem = {
  type: 'link' | 'section';
  to?: string;
  label: string;
  id: string;
  icon: React.ReactNode;
  items?: Array<Omit<SidebarItem, 'items' | 'type'>>;
}

export const sidebarItems: Array<SidebarItem> = [
  {
    type: 'link',
    label: 'Dashboard',
    id: 'dashboard',
    to: '/user/home',
    icon: <LayoutDashboard size={16} />,

  },

  {
    type: 'section',
    label: 'Monitoring',
    id: 'monitoring',
    icon: <Eye size={16} />,
    items: [
      { to: '/user/siteoverview', label: 'Site summary', id: 'site_summary', icon: <ServerCog size={16} /> },

      { to: '/user/analytics', label: 'Site Analysis', id: 'site_analysis', icon: <ChartBarBig size={16} /> },
      { to: '/user/alarm', label: 'Alarms', id: 'alarm', icon: <AlarmClock size={16} /> },
      { to: '/user/report', label: 'Report', id: 'report', icon: <FileText size={16} /> },
      { to: '/user/equipmentCategory', label: 'Equipment Category', id: 'equipment_category', icon: <ServerCog size={16} /> },

    ],
  },
  {
    type: 'section',
    label: 'Administration',
    id: 'administration',
    icon: <KeyRound size={16} />,
    items: [
      { to: '/user/customerConfiguration', label: 'Customer Configuration', id: 'customer_configuration', icon: <Building size={16} /> },
      { to: '/user/siteConfiguration', label: 'Site Configuration', id: 'site_configuration', icon: <MapPin size={16} /> },
      { to: '/user/equipmentDetails', label: 'Equipment Details', id: 'equipment_details', icon: <Cpu size={16} /> },
      { to: '/user/user-config', label: 'User Configuration', id: 'user_configuration', icon: <Users size={16} /> },
      { to: '/user/userRole', label: 'User Role', id: 'user_role', icon: <ShieldCheck size={16} /> },
      { to: '/user/CustomizeAlert', label: 'Customized Alarms Configuration', id: 'customize_alarms_configuration', icon: <OctagonAlert size={16} /> },




    ],
  },
  {
    type: 'section',
    label: 'Configuration',
    id: 'configuration',
    icon: <Wrench size={16} />,
    items: [
      { to: '/user/FTPConfiguration', label: 'FTP Configuration', id: 'ftp_configuration', icon: <ServerCog size={16} /> },
      { to: '/user/equipmentConfiguration', label: 'Equipment Configuration', id: 'equipment_configuration', icon: <Hammer size={16} /> },
      { to: '/user/standardParameter', label: 'Standard Parameter', id: 'standard_parameter', icon: <SlidersHorizontal size={16} /> },
      { to: '/user/equipmentType', label: 'Equipment Type', id: 'equipment_type', icon: <SlidersHorizontal size={16} /> },
      { to: '/user/manufacture', label: 'Manufacture', id: 'manufacture', icon: <Factory size={16} /> },
      { to: '/user/statusConfiguration', label: 'Status Configuration', id: 'status_configuration', icon: <ToggleLeft size={16} /> },
      { to: '/user/errorCode', label: 'Error Code', id: 'error_code', icon: <Bug size={16} /> },
      { to: '/user/equipmentCategory', label: 'Equipment Category', id: 'equipment_category', icon: <ServerCog size={16} /> },
      { to: '/user/datalogger', label: 'Data Logger', id: 'datalogger', icon: <Upload size={16} /> },
      { to: '/user/defmaster', label: 'Def_Master', id: 'defmaster', icon: <File size={16} /> },
       { to: '/user/sitemap', label: 'Site Map', id: 'sitemap', icon: <FolderKanban  size={16} /> },


    ],
  },


];
