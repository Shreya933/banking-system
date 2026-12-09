import { BarChart3, Bell, Building2, Headphones, LayoutDashboard, Settings } from 'lucide-react'
import type { RoleNavItem } from '@/components/common/RoleShell'

export const managerSidebarNav: RoleNavItem[] = [
  { label: 'Dashboard', path: '/manager/dashboard', icon: LayoutDashboard },
  { label: 'Branch Operations', path: '/manager/operations', icon: Building2 },
  { label: 'Customer Service', path: '/manager/customers', icon: Headphones },
  { label: 'Reports', path: '/manager/reports', icon: BarChart3 },
  { label: 'Notifications', path: '/manager/notifications', icon: Bell },
  { label: 'Settings', path: '/manager/settings', icon: Settings },
]
