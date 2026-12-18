import { BarChart3, Bell, Building2, Headphones, LayoutDashboard, Settings, type LucideIcon } from 'lucide-react'

export interface ManagerNavItem {
  label: string
  path: string
  icon: LucideIcon
}

export const managerSidebarNav: ManagerNavItem[] = [
  { label: 'Dashboard', path: '/manager/dashboard', icon: LayoutDashboard },
  { label: 'Branch Operations', path: '/manager/operations', icon: Building2 },
  { label: 'Customer Service', path: '/manager/customers', icon: Headphones },
  { label: 'Reports', path: '/manager/reports', icon: BarChart3 },
  { label: 'Notifications', path: '/manager/notifications', icon: Bell },
  { label: 'Settings', path: '/manager/settings', icon: Settings },
]
