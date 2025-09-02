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
  ToggleLeft,
  Users,
  Wrench,
  Upload,
  File,
  FolderKanban,
} from 'lucide-react'

export type SidebarItem = {
  type: 'link' | 'section'
  to?: string
  label: string
  icon: React.ReactNode
  items?: Array<Omit<SidebarItem, 'items' | 'type'>>
}

export const sidebarItems: Array<SidebarItem> = [
  {
    type: 'link',
    label: 'Dashboard',
    to: '/user/home',
    icon: <LayoutDashboard size={16} />,
  },

  {
    type: 'section',
    label: 'Monitoring',
    icon: <Eye size={16} />,
    items: [
      {
        to: '/user/siteoverview',
        label: 'Site summary',
        icon: <ServerCog size={16} />,
      },

      {
        to: '/user/analytics',
        label: 'Site Analysis',
        icon: <ChartBarBig size={16} />,
      },
      { to: '/user/alarm', label: 'Alarms', icon: <AlarmClock size={16} /> },
      { to: '/user/report', label: 'Report', icon: <FileText size={16} /> },
      {
        to: '/user/equipmentCategory',
        label: 'Equipment Category',
        icon: <ServerCog size={16} />,
      },
    ],
  },
  {
    type: 'section',
    label: 'Administration',
    icon: <KeyRound size={16} />,
    items: [
      {
        to: '/user/customerConfiguration',
        label: 'Customer Configuration',
        icon: <Building size={16} />,
      },
      {
        to: '/user/siteConfiguration',
        label: 'Site Configuration',
        icon: <MapPin size={16} />,
      },
      {
        to: '/user/equipmentDetails',
        label: 'Equipment Details',
        icon: <Cpu size={16} />,
      },
      {
        to: '/user/user-config',
        label: 'User Configuration',
        icon: <Users size={16} />,
      },
      {
        to: '/user/userRole',
        label: 'User Role',
        icon: <ShieldCheck size={16} />,
      },
      {
        to: '/user/CustomizeAlert',
        label: 'Customized Alarms Configuration',
        icon: <OctagonAlert size={16} />,
      },
    ],
  },
  {
    type: 'section',
    label: 'Configuration',
    icon: <Wrench size={16} />,
    items: [
      {
        to: '/user/FTPConfiguration',
        label: 'FTP Configuration',
        icon: <ServerCog size={16} />,
      },
      {
        to: '/user/equipmentConfiguration',
        label: 'Equipment Configuration',
        icon: <Hammer size={16} />,
      },
      {
        to: '/user/standardParameter',
        label: 'Standard Parameter',
        icon: <SlidersHorizontal size={16} />,
      },
      {
        to: '/user/equipmentType',
        label: 'Equipment Type',
        icon: <SlidersHorizontal size={16} />,
      },
      {
        to: '/user/manufacture',
        label: 'Manufacture',
        icon: <Factory size={16} />,
      },
      {
        to: '/user/statusConfiguration',
        label: 'Status Configuration',
        icon: <ToggleLeft size={16} />,
      },
      { to: '/user/errorCode', label: 'Error Code', icon: <Bug size={16} /> },
      {
        to: '/user/datalogger',
        label: 'Data Logger',
        icon: <Upload size={16} />,
      },
      { to: '/user/defmaster', label: 'Def_Master', icon: <File size={16} /> },
      {
        to: '/user/siteMap',
        label: 'Site Map',
        icon: <FolderKanban size={16} />,
      },
    ],
  },
]
