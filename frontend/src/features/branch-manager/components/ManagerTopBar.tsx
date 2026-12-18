import { format } from 'date-fns'
import { Building2, CalendarDays, MapPin } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ManagerNotificationBell } from '@/features/branch-manager/components/ManagerNotificationBell'
import { managerSidebarNav } from '@/features/branch-manager/config/sidebarNav'
import { useModuleChrome } from '@/features/admin/context/ModuleChromeContext'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'

const SECTION_COPY: Record<string, { title: string; subtitle: string }> = {
  '/manager/dashboard': {
    title: 'Welcome Back, Branch Manager!',
    subtitle: "Here's an overview of your branch performance",
  },
  '/manager/operations': {
    title: 'Branch Operations',
    subtitle: 'Counter, day cash, customer 360, and day-end close for your branch.',
  },
  '/manager/customers': {
    title: 'Customer Service',
    subtitle: 'Approvals inbox for KYC, cards, loans, high-value transfers, and support.',
  },
  '/manager/reports': {
    title: 'Reports',
    subtitle: 'Branch-scoped performance, transaction and growth reports.',
  },
  '/manager/notifications': {
    title: 'Notifications',
    subtitle: 'Branch alerts, KYC, loans and customer activity.',
  },
  '/manager/settings': {
    title: 'Settings',
    subtitle: 'Branch profile and manager preferences. No global platform settings.',
  },
}

export function ManagerTopBar() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { actions } = useModuleChrome()
  const { bankName, branchName, brand, bankCode, branchCode } = useMembership()
  const current = managerSidebarNav.find((item) => pathname.startsWith(item.path))
  const base =
    SECTION_COPY[current?.path ?? ''] ??
    SECTION_COPY['/manager/dashboard'] ?? {
      title: current?.label ?? 'Branch Manager',
      subtitle: 'Branch workspace',
    }

  const copy =
    current?.path === '/manager/dashboard'
      ? {
          title: `Welcome Back, ${user?.name ?? 'Branch Manager'}!`,
          subtitle: `${bankName} · ${branchName}`,
        }
      : base

  const today = format(new Date(), 'MMM d, yyyy')

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-admin-on-surface">{copy.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-admin-on-surface-variant text-pretty">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
          {actions}
          <div className="hidden lg:block">
            <ManagerNotificationBell />
          </div>
          <div className="inline-flex h-10 items-center gap-2 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm font-medium text-admin-on-surface">
            <CalendarDays className="h-4 w-4" style={{ color: brand.primary }} />
            <span className="tabular-nums">{today}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3.5 py-3">
          <Building2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: brand.primary }} />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Participating Bank
            </p>
            <p className="truncate text-sm font-semibold text-admin-on-surface">{bankName}</p>
            {bankCode ? (
              <p className="text-xs text-admin-on-surface-variant">Code {bankCode}</p>
            ) : null}
          </div>
        </div>
        <div className="flex items-start gap-2.5 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3.5 py-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: brand.primary }} />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Assigned Branch
            </p>
            <p className="truncate text-sm font-semibold text-admin-on-surface">{branchName}</p>
            {branchCode ? (
              <p className="text-xs text-admin-on-surface-variant">Code {branchCode}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
