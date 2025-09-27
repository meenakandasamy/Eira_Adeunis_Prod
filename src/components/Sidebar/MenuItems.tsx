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
  ToggleLeft, Users, Wrench, Upload, File,FolderKanban ,Building2
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
export type SidebarItem = {
  type: 'link' | 'section';
  to?: string;
  label: string;
  sublabel:string;
  id: string;
  icon: LucideIcon;
  items?: Array<Omit<SidebarItem, 'items' | 'type'>>;
}

export const sidebarItems: Array<SidebarItem> = [
  {
    type: 'link',
    label: 'Dashboard',
    id: 'dashboard',
    to: '/user/home',
    icon: LayoutDashboard ,

  },

  {
    type: 'section',
    label: 'Monitoring',
    id: 'monitoring',
    icon: Eye,
    items: [
      { to: '/user/siteoverview', label: 'Site summary', id: 'site_summary', icon: ServerCog },
      { to: '/user/analytics', label: 'Site Analysis', id: 'site_analysis', icon: ChartBarBig  },
      { to: '/user/alarm', label: 'Alarms', id: 'alarm', icon: AlarmClock },
      { to: '/user/report', label: 'Report', id: 'report', icon: FileText  },
    

    ],
  },
  {
    type: 'section',
    label: 'Administration',
    id: 'administration',
    icon: KeyRound,
    items: [
      { to: '/user/customerConfiguration',sublabel:"", label: 'Customer Configuration', id: 'customer_configuration', icon: Building },
       { to: '/user/companyconfiguration',sublabel:"", label: 'Company Configuration', id: 'customer_configuration', icon: Building2 },


      
      { to: '/user/siteConfiguration',sublabel:"",label: 'Site Configuration', id: 'site_configuration', icon: MapPin  },
      { to: '/user/equipmentDetails', sublabel:"",label: 'Equipment Details', id: 'equipment_details', icon: Cpu },
      { to: '/user/user-config', sublabel:"",label: 'User Configuration', id: 'user_configuration', icon: Users  },
      { to: '/user/userRole' ,label: 'User Role', id: 'user_role', icon: ShieldCheck },
      { to: '/user/CustomizeAlert',label: 'Customized Alarms ',sublabel:"Configuration" ,id: 'customize_alarms_configuration', icon: OctagonAlert },
    ],
  },
  {
    type: 'section',
    label: 'Configuration',
    id: 'configuration',
    icon: Wrench,
    items: [
      { to: '/user/FTPConfiguration',sublabel:"", label: 'FTP Configuration', id: 'ftp_configuration', icon: ServerCog },
      { to: '/user/equipmentConfiguration', label: 'Equipment Configuration', id: 'equipment_configuration',sublabel:"", icon: Hammer },
        { to: '/user/equipmentCategory', label: 'Equipment Category', id: 'equipment_category',sublabel:"" ,icon: ServerCog  },
      { to: '/user/equipmentType', label: 'Equipment Type', id: 'equipment_type',sublabel:"", icon: SlidersHorizontal},
       { to: '/user/standardParameter', label: 'Standard Parameter', id: 'standard_parameter',sublabel:"",icon: SlidersHorizontal },
      { to: '/user/manufacture', label: 'Manufacture', id: 'manufacture', icon: Factory ,sublabel:""},
      { to: '/user/statusConfiguration', label: 'Status Configuration', id: 'status_configuration',sublabel:"", icon: ToggleLeft },
      { to: '/user/errorCode', label: 'Error Code', id: 'error_code', icon: Bug,sublabel:"" },
      { to: '/user/datalogger', label: 'Data Logger', id: 'datalogger', icon: Upload,sublabel:"" },
      { to: '/user/defmaster', label: 'Def_Master', id: 'defmaster', icon: File ,sublabel:"" },
       { to: '/user/sitemap', label: 'Site Map', id: 'sitemap', icon: FolderKanban },


    ],
  },


];
