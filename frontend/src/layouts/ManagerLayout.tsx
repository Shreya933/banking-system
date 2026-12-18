import { useState, type CSSProperties } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { ModuleChromeProvider } from '@/features/admin/context/ModuleChromeContext'
import { ManagerNotificationBell } from '@/features/branch-manager/components/ManagerNotificationBell'
import { ManagerTopBar } from '@/features/branch-manager/components/ManagerTopBar'
import { managerSidebarNav } from '@/features/branch-manager/config/sidebarNav'
import {
  ManagerNotificationsProvider,
  useManagerNotifications,
} from '@/features/branch-manager/context/ManagerNotificationsContext'
import { useAuth } from '@/features/auth/context/AuthContext'
import { brandCssVars } from '@/features/platform/config/bankBrands'
import { useMembership } from '@/features/platform/hooks/useMembership'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { getManagerApprovalQueue } from '@/services/platformApi'
import { ProfileAvatarButton } from '@/components/common/ProfileAvatarButton'
import { classNames } from '@/utils/format'

function ManagerSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const { bankName, branchName, brand } = useMembership()
  const { revisedAt } = usePlatform()
  const navigate = useNavigate()
  const { unreadCount } = useManagerNotifications()
  const pendingApprovals = getManagerApprovalQueue(user).counts.total
  void revisedAt

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const mainItems = managerSidebarNav.slice(0, 4)
  const otherItems = managerSidebarNav.slice(4)

  const renderItem = (item: (typeof managerSidebarNav)[number]) => {
    const Icon = item.icon
    const approvalBadge = item.path === '/manager/customers' && pendingApprovals > 0
    const notifBadge = item.path === '/manager/notifications' && unreadCount > 0
    const badgeCount = approvalBadge ? pendingApprovals : notifBadge ? unreadCount : 0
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
        {badgeCount > 0 ? (
          <span className="shrink-0 rounded-full bg-admin-error px-1.5 py-0.5 text-[10px] font-bold text-white">
            {badgeCount > 9 ? '9+' : badgeCount}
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
            {user?.name ?? 'Branch Manager'}
          </p>
          <p className="truncate text-xs font-medium" style={{ color: brand.primary }}>
            {bankName}
          </p>
          <p className="truncate text-[11px] text-admin-on-surface-variant">{branchName}</p>
        </div>
      </div>

      <nav
        className="admin-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2"
        aria-label="Branch manager navigation"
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

export function ManagerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { brand, bankName } = useMembership()
  const shellStyle = brandCssVars(brand) as CSSProperties

  return (
    <ManagerNotificationsProvider>
      <ModuleChromeProvider>
        <div
          className="admin-app bank-workspace flex min-h-dvh"
          style={{ ...shellStyle, background: brand.surface }}
          data-bank-id={brand.bankId}
        >
          <div className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-[260px]">
            <ManagerSidebarNav />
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
                <ManagerSidebarNav onNavigate={() => setMobileOpen(false)} />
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
              <ManagerNotificationBell />
            </div>
            <main className="flex flex-1 flex-col gap-5 p-4 sm:p-6 lg:px-7 lg:py-6">
              <ManagerTopBar />
              <Outlet />
            </main>
          </div>
        </div>
      </ModuleChromeProvider>
    </ManagerNotificationsProvider>
  )
}
