import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Users,
  Landmark,
  UserCog,
  Wallet,
  ArrowLeftRight,
  HandCoins,
  CreditCard,
  Send,
  ShieldCheck,
  BarChart3,
  Shield,
  Bell,
  Settings,
  Headphones,
  Building2,
} from 'lucide-react'

export interface AdminNavItem {
  label: string
  path: string
  icon: LucideIcon
}

export const ADMIN_SIDEBAR_NAV: AdminNavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'User Management', path: '/admin/users', icon: Users },
  { label: 'Branch Management', path: '/admin/branches', icon: Landmark },
  { label: 'Employee Management', path: '/admin/employees', icon: UserCog },
  { label: 'Account Management', path: '/admin/accounts', icon: Wallet },
  { label: 'Transactions Management', path: '/admin/transactions', icon: ArrowLeftRight },
  { label: 'Loan Management', path: '/admin/loans', icon: HandCoins },
  { label: 'Card Management', path: '/admin/cards', icon: CreditCard },
  { label: 'Fund Transfer Management', path: '/admin/fund-transfers', icon: Send },
  { label: 'KYC & Verification', path: '/admin/kyc', icon: ShieldCheck },
  { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
  { label: 'Security & Audit', path: '/admin/security', icon: Shield },
  { label: 'Notifications', path: '/admin/notifications', icon: Bell },
  { label: 'Settings & Configuration', path: '/admin/settings', icon: Settings },
  { label: 'Support & Complaints', path: '/admin/support', icon: Headphones },
  { label: 'Bank Management', path: '/admin/banks', icon: Building2 },
]
