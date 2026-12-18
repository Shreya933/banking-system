import { format } from 'date-fns'
import { Building2, CalendarDays, MapPin, UserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useModuleChrome } from '@/features/admin/context/ModuleChromeContext'
import { CustomerNotificationBell } from '@/features/customer/components/CustomerNotificationBell'
import { customerSidebarNav } from '@/features/customer/config/sidebarNav'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'

const SECTION_COPY: Record<string, { title: string; subtitle: string }> = {
  '/customer/dashboard': {
    title: 'Welcome Back',
    subtitle: 'Your personal banking workspace for your linked bank and branch.',
  },
  '/customer/accounts': {
    title: 'My Accounts',
    subtitle: 'Accounts linked to your customer profile at your participating bank.',
  },
  '/customer/transactions': {
    title: 'Transactions',
    subtitle: 'Filter history, open a receipt, or dispute a debit.',
  },
  '/customer/transfers': {
    title: 'Transfers',
    subtitle: 'Confirm → OTP → receipt. Daily and per-transfer limits apply.',
  },
  '/customer/loans': {
    title: 'Loans',
    subtitle: 'Apply, track status, view EMI schedule, and pay the next EMI.',
  },
  '/customer/cards': {
    title: 'Cards',
    subtitle: 'Block, limits, international toggle, and PIN — PAN/CVV never shown.',
  },
  '/customer/profile': {
    title: 'Profile',
    subtitle: 'Personal details, alerts, KYC status, and password.',
  },
  '/customer/support': {
    title: 'Support',
    subtitle: 'Open tickets, link a transaction, and follow the thread.',
  },
}

export function CustomerTopBar() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { actions } = useModuleChrome()
  const { bankName, branchName, managerName, brand, bankCode, branchCode } = useMembership()
  const current = customerSidebarNav.find((item) => pathname.startsWith(item.path))
  const base =
    SECTION_COPY[current?.path ?? ''] ??
    SECTION_COPY['/customer/dashboard'] ?? {
      title: current?.label ?? 'Customer',
      subtitle: 'Personal banking workspace',
    }

  const copy =
    current?.path === '/customer/dashboard'
      ? {
          title: `Welcome Back, ${user?.name ?? 'Customer'}!`,
          subtitle: `${bankName} · ${branchName}`,
        }
      : base

  const today = format(new Date(), 'MMM d, yyyy')

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-admin-on-surface">{copy.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-admin-on-surface-variant text-pretty">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {actions}
          <div className="hidden lg:block">
            <CustomerNotificationBell />
          </div>
          <div className="inline-flex h-10 items-center gap-2 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm font-medium text-admin-on-surface">
            <CalendarDays className="h-4 w-4" style={{ color: brand.primary }} />
            <span className="tabular-nums">{today}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5">
          <Building2 className="h-4 w-4 shrink-0" style={{ color: brand.primary }} />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Bank
            </p>
            <p className="truncate text-sm font-semibold text-admin-on-surface">
              {bankName}
              {bankCode ? (
                <span className="ml-1.5 font-normal text-admin-on-surface-variant">· {bankCode}</span>
              ) : null}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5">
          <MapPin className="h-4 w-4 shrink-0" style={{ color: brand.primary }} />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Branch
            </p>
            <p className="truncate text-sm font-semibold text-admin-on-surface">
              {branchName}
              {branchCode ? (
                <span className="ml-1.5 font-normal text-admin-on-surface-variant">· {branchCode}</span>
              ) : null}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5">
          <UserRound className="h-4 w-4 shrink-0" style={{ color: brand.primary }} />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Branch Manager
            </p>
            <p className="truncate text-sm font-semibold text-admin-on-surface">{managerName}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
