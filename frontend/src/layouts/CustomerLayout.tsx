import { useState, type CSSProperties } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { ModuleChromeProvider } from '@/features/admin/context/ModuleChromeContext'
import { CustomerNotificationBell } from '@/features/customer/components/CustomerNotificationBell'
import { CustomerTopBar } from '@/features/customer/components/CustomerTopBar'
import { customerSidebarNav } from '@/features/customer/config/sidebarNav'
import {
  CustomerNotificationsProvider,
  useCustomerNotifications,
} from '@/features/customer/context/CustomerNotificationsContext'
import { useSessionTimeout } from '@/features/customer/hooks/useSessionTimeout'
import { useAuth } from '@/features/auth/context/AuthContext'
import { brandCssVars } from '@/features/platform/config/bankBrands'
import { useMembership } from '@/features/platform/hooks/useMembership'
import { ProfileAvatarButton } from '@/components/common/ProfileAvatarButton'
import { classNames } from '@/utils/format'

function CustomerSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const { bankName, branchName, brand } = useMembership()
  const navigate = useNavigate()
  const { unreadCount } = useCustomerNotifications()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const mainItems = customerSidebarNav.slice(0, 6)
  const otherItems = customerSidebarNav.slice(6)

  const renderItem = (item: (typeof customerSidebarNav)[number]) => {
    const Icon = item.icon
    const showBadge = item.path === '/customer/support' && unreadCount > 0
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onNavigate}
        className={({ isActive }) =>
          classNames(
            'flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-150',
            isActive
              ? 'text-white shadow-[0_8px_18px_rgba(0,0,0,0.18)]'
              : 'text-admin-on-surface-variant hover:bg-admin-surface-low hover:text-admin-on-surface',
          )
        }
        style={({ isActive }) => (isActive ? { backgroundColor: brand.primary } : undefined)}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
        <span className="min-w-0 flex-1 leading-snug">{item.label}</span>
        {showBadge ? (
          <span className="shrink-0 rounded-full bg-admin-error px-1.5 py-0.5 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </NavLink>
    )
  }

  return (
    <aside className="flex h-dvh max-h-dvh w-[260px] flex-col border-r border-admin-outline-variant bg-admin-surface-lowest">
      <div className="flex shrink-0 items-center gap-3 px-4 pt-5 pb-3">
        <ProfileAvatarButton size="sm" primaryColor={brand.primary} />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-admin-on-surface">
            {user?.name ?? 'Customer'}
          </p>
          <p className="truncate text-xs font-medium" style={{ color: brand.primary }}>
            {bankName}
          </p>
          <p className="truncate text-[11px] text-admin-on-surface-variant">{branchName}</p>
        </div>
      </div>

      <nav
        className="admin-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2"
        aria-label="Customer navigation"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-0.5 text-[11px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Main Menu
            </p>
            <div className="flex flex-col gap-0.5">{mainItems.map(renderItem)}</div>
          </div>

          <div className="flex flex-col gap-1 border-t border-admin-outline-variant pt-3">
            <p className="px-3 pb-0.5 text-[11px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
              Others
            </p>
            <div className="flex flex-col gap-0.5">{otherItems.map(renderItem)}</div>
          </div>
        </div>
      </nav>

      <div className="shrink-0 border-t border-admin-outline-variant bg-admin-surface-lowest px-3 py-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-admin-on-surface-variant transition-colors hover:bg-admin-surface-low hover:text-admin-on-surface"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.85} />
          Logout
        </button>
      </div>
    </aside>
  )
}

function CustomerSessionBanner() {
  const warning = useSessionTimeout()
  if (!warning) return null
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950">
      {warning}
    </div>
  )
}

export function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { brand, bankName } = useMembership()
  const shellStyle = brandCssVars(brand) as CSSProperties

  return (
    <CustomerNotificationsProvider>
      <ModuleChromeProvider>
        <div
          className="admin-app bank-workspace flex min-h-dvh"
          style={{ ...shellStyle, background: brand.surface }}
          data-bank-id={brand.bankId}
        >
          <div className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-[260px]">
            <CustomerSidebarNav />
          </div>

          {mobileOpen ? (
            <div className="fixed inset-0 z-40 lg:hidden">
              <button
                type="button"
                aria-label="Close sidebar overlay"
                className="absolute inset-0 bg-black/35"
                onClick={() => setMobileOpen(false)}
              />
              <div className="relative z-50 h-full w-[260px] shadow-2xl">
                <CustomerSidebarNav onNavigate={() => setMobileOpen(false)} />
              </div>
            </div>
          ) : null}

          <div className="flex min-h-dvh flex-1 flex-col lg:pl-[260px]">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-admin-outline-variant bg-admin-surface-lowest/90 px-4 py-3 backdrop-blur lg:hidden">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-xl border border-admin-outline-variant bg-admin-surface-lowest p-2 text-admin-on-surface"
                  aria-label="Open sidebar"
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <span className="truncate text-sm font-semibold text-admin-on-surface">{bankName}</span>
              </div>
              <CustomerNotificationBell />
            </div>
            <main className="flex flex-1 flex-col gap-5 p-4 sm:p-6 lg:px-7 lg:py-6">
              <CustomerTopBar />
              <CustomerSessionBanner />
              <Outlet />
            </main>
          </div>
        </div>
      </ModuleChromeProvider>
    </CustomerNotificationsProvider>
  )
}
