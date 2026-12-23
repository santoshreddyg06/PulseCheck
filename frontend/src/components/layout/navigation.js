import {
  LayoutDashboard,
  Server,
  AlertTriangle,
  ChartNoAxesCombined,
  Bell,
  Settings,
} from 'lucide-react'

export const navigationGroups = [
  {
    title: 'Overview',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Monitoring',
    items: [
      { name: 'Monitors', path: '/monitors', icon: Server },
      { name: 'Incidents', path: '/incidents', icon: AlertTriangle },
    ],
  },
  {
    title: 'Insights',
    items: [
      { name: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
    ],
  },
  {
    title: 'General',
    items: [
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
]
