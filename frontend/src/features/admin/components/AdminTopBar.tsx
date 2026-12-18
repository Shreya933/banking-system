import { useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { NotificationBell } from '@/features/admin/components/NotificationBell'
import { useModuleChrome } from '@/features/admin/context/ModuleChromeContext'
import { ADMIN_SIDEBAR_NAV } from '@/features/admin/config/sidebarNav'

const SECTION_COPY: Record<string, { title: string; subtitle: string }> = {
  '/admin/dashboard': {
    title: 'Welcome Back, System Administrator!',
    subtitle: "Here's an overview of the CBMS network across participating banks",
  },
  '/admin/users': {
    title: 'User Management',
    subtitle: 'Provision customers, branch managers and employees. System Admin is a single platform role.',
  },
  '/admin/branches': {
    title: 'Branch Management',
    subtitle: 'Manage branches across all participating banks. One manager is assigned per branch.',
  },
  '/admin/employees': {
    title: 'Employee Management',
    subtitle: 'Oversee staff assignments, roles and branch placements.',
  },
  '/admin/accounts': {
    title: 'Account Management',
    subtitle: 'Monitor customer accounts opened after KYC approval across banks.',
  },
  '/admin/transactions': {
    title: 'Transactions Management',
    subtitle: 'Review and reconcile platform transaction activity.',
  },
  '/admin/loans': {
    title: 'Loan Management',
    subtitle: 'Track loan applications, approvals and disbursements.',
  },
  '/admin/cards': {
    title: 'Card Management',
    subtitle: 'Control debit and credit card issuance and status.',
  },
  '/admin/fund-transfers': {
    title: 'Fund Transfer Management',
    subtitle: 'Monitor inter-account and inter-bank fund transfers.',
  },
  '/admin/kyc': {
    title: 'KYC & Verification',
    subtitle: 'Approve customer KYC so savings accounts can be activated.',
  },
  '/admin/reports': {
    title: 'Reports & Analytics',
    subtitle: 'Banking reports, branch performance and financial summaries.',
  },
  '/admin/security': {
    title: 'Security & Audit',
    subtitle: 'Audit trails, access logs and security events.',
  },
  '/admin/notifications': {
    title: 'Notifications',
    subtitle: 'System and bank operational alerts for platform administrators.',
  },
  '/admin/settings': {
    title: 'Settings & Configuration',
    subtitle: 'General preferences, notifications and system configuration.',
  },
  '/admin/support': {
    title: 'Support & Complaints',
    subtitle: 'Handle customer complaints and support tickets.',
  },
  '/admin/banks': {
    title: 'Bank Management',
    subtitle: 'Manage participating banks in the CBMS network.',
  },
}

export function AdminTopBar() {
  const { pathname } = useLocation()
  const { actions } = useModuleChrome()
  const current = ADMIN_SIDEBAR_NAV.find((item) => pathname.startsWith(item.path))
  const copy =
    SECTION_COPY[current?.path ?? ''] ??
    SECTION_COPY['/admin/dashboard'] ?? {
      title: current?.label ?? 'System Admin',
      subtitle: 'Live admin workspace',
    }
  const today = format(new Date(), 'MMM d, yyyy')

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold tracking-tight text-admin-on-surface">{copy.title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-admin-on-surface-variant text-pretty">{copy.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
        {actions}
        <div className="hidden lg:block">
          <NotificationBell />
        </div>
        <div className="inline-flex h-10 items-center gap-2 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm font-medium text-admin-on-surface">
          <CalendarDays className="h-4 w-4 text-deep-teal" />
          <span className="tabular-nums">{today}</span>
        </div>
      </div>
    </div>
  )
}
