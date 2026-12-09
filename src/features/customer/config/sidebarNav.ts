import {
  ArrowLeftRight,
  CircleHelp,
  CreditCard,
  Landmark,
  LayoutDashboard,
  ReceiptText,
  UserRound,
  WalletCards,
} from 'lucide-react'
import type { RoleNavItem } from '@/components/common/RoleShell'

export const customerSidebarNav: RoleNavItem[] = [
  { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
  { label: 'My Accounts', path: '/customer/accounts', icon: Landmark },
  { label: 'Transactions', path: '/customer/transactions', icon: ReceiptText },
  { label: 'Transfers', path: '/customer/transfers', icon: ArrowLeftRight },
  { label: 'Loans', path: '/customer/loans', icon: WalletCards },
  { label: 'Cards', path: '/customer/cards', icon: CreditCard },
  { label: 'Profile', path: '/customer/profile', icon: UserRound },
  { label: 'Support', path: '/customer/support', icon: CircleHelp },
]
