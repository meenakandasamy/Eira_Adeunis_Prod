import {
  Bug,
  Building,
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
  ToggleLeft,TrendingUp , Users, Wrench, Upload, File,FolderKanban ,Building2, BarChart3, Database,Network,Cable,Layers,Cog,ListChecks
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
export type SidebarItem = {
  type: 'link' | 'section';
  to?: string;
  label: string;
  sublabel?:string;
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
      { to: '/user/siteoverview', label: 'Site summary', id: 'siteList', icon: ServerCog },
      { to: '/user/analytics', label: 'Site Analysis', id: 'viewAnalytics', icon: ChartBarBig  },
      { to: '/user/alarm', label: 'Alarms', id: 'alarms', icon: AlarmClock },
      { to: '/user/report', label: 'Report', id: 'report', icon: FileText  },
    ],
  },
  {
    type: 'section',
    label: 'Administration',
    id: 'administration',
    icon: KeyRound,
    items: [
      { to: '/user/customerConfiguration', label: 'Customer Configuration', id: 'customerConfiguration', icon: Building },
      // { to: '/user/companyconfiguration', label: 'Company Configuration', id: 'companyConfiguration', icon: Building2 },
      { to: '/user/siteConfiguration',label: 'Site Configuration', id: 'siteConfiguration', icon: MapPin  },
      { to: '/user/equipmentDetails',label: 'Site Equipment', id: 'equipmentList', icon: Cpu },
       { to: '/user/CustomizeAlert',label: 'Customized Alarms',sublabel:"Configuration" ,id: 'customizedAlert', icon: OctagonAlert },
      { to: '/user/user-config',label: 'User Configuration', id: 'userConfiguration', icon: Users  },
      { to: '/user/userRole' ,label: 'User Role', id: 'userRoleConfiguration', icon: ShieldCheck },

     
    ],
  },
  {
    type: 'section',
    label: 'Configuration',
    id: 'configuration',
    icon: Wrench,
    items: [
      { to: '/user/FTPConfiguration',sublabel:"", label: 'FTP Configuration', id: 'ftpConfiguration', icon: Network },
      { to: '/user/equipmentConfiguration', label: 'Equipment Configuration', id: 'equipmentConfiguration', icon: Cable },
        { to: '/user/equipmentCategory', label: 'Equipment Category', id: 'equipmentCategory',icon: Layers  },
      { to: '/user/equipmentType', label: 'Equipment Model', id: 'equipmentTypeConfiguration', icon: Cog},
      { to: '/user/expectedData', label: 'Expected Data', id: 'expectedData', icon: TrendingUp  },
      { to: '/user/standardParameter', label: 'Platform Parameter', id: 'standardParameter',icon: ListChecks },
      { to: '/user/manufacture', label: 'Manufacturer', id: 'industryConfiguration', icon: Factory },
      { to: '/user/statusConfiguration', label: 'Status', id: 'statusConfiguration', icon: ToggleLeft },
       { to: '/user/currency', label: 'Currency', id: 'currencyConfiguration', icon: FileText },
      { to: '/user/errorCode', label: 'Error Codes', id: 'errorConfiguration', icon: Bug,},
      { to: '/user/datalogger', label: 'Parameters Mapping', id: 'dataLoggerConfiguration', icon: Upload, },
      { to: '/user/defmaster', label: 'Parameters Mapping Template', id: 'defMaster', icon: File ,},
      //  { to: '/user/sitemap', label: 'Users / Sites mapping', id: 'userSiteMap', icon: FolderKanban },
    ],
  },
   {
    type: 'link',
    label: 'Public Dashboard URL',
    id: 'dashboardUrl',
    to: '/user/handleGenerateURL',
    icon: BarChart3 ,
  }

];
console.log('Sidebar items:', sidebarItems);


