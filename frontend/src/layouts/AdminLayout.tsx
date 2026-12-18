import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { ADMIN_SIDEBAR_NAV } from '@/features/admin/config/sidebarNav'
import { AdminTopBar } from '@/features/admin/components/AdminTopBar'
import { NotificationBell } from '@/features/admin/components/NotificationBell'
import {
  AdminNotificationsProvider,
  useAdminNotifications,
} from '@/features/admin/context/AdminNotificationsContext'
import { ModuleChromeProvider } from '@/features/admin/context/ModuleChromeContext'
import { ProfileAvatarButton } from '@/components/common/ProfileAvatarButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { classNames } from '@/utils/format'

function AdminSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { unreadCount } = useAdminNotifications()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const mainItems = ADMIN_SIDEBAR_NAV.slice(0, 11)
  const otherItems = ADMIN_SIDEBAR_NAV.slice(11)

  const renderItem = (item: (typeof ADMIN_SIDEBAR_NAV)[number]) => {
    const Icon = item.icon
    const showBadge = item.path === '/admin/notifications' && unreadCount > 0
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onNavigate}
        className={({ isActive }) =>
          classNames(
            'flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-150',
            isActive
              ? 'bg-deep-teal text-white shadow-[0_8px_18px_rgba(15,104,102,0.28)]'
              : 'text-admin-on-surface-variant hover:bg-admin-surface-low hover:text-admin-on-surface',
          )
        }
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
        <ProfileAvatarButton size="sm" primaryColor="#0f6866" />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-admin-on-surface">
            {user?.name ?? 'System Admin'}
          </p>
          <p className="truncate text-xs text-admin-on-surface-variant">Super Administrator</p>
        </div>
      </div>

      <nav
        className="admin-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2"
        aria-label="System admin navigation"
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

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <AdminNotificationsProvider>
      <ModuleChromeProvider>
        <div className="admin-app flex min-h-dvh">
          <div className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-[260px]">
            <AdminSidebarNav />
          </div>

          {mobileOpen ? (
            <div className="fixed inset-0 z-40 lg:hidden">
              <button
                type="button"
                aria-label="Close sidebar overlay"
                className="absolute inset-0 bg-deep-teal/40"
                onClick={() => setMobileOpen(false)}
              />
              <div className="relative z-50 h-full w-[260px] shadow-2xl">
                <AdminSidebarNav onNavigate={() => setMobileOpen(false)} />
              </div>
            </div>
          ) : null}

          <div className="flex min-h-dvh flex-1 flex-col lg:pl-[260px]">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-admin-outline-variant bg-admin-surface/90 px-4 py-3 backdrop-blur lg:hidden">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-xl border border-admin-outline-variant bg-admin-surface-lowest p-2 text-admin-on-surface"
                  aria-label="Open sidebar"
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <span className="text-sm font-semibold text-admin-on-surface">CBMS Admin</span>
              </div>
              <NotificationBell />
            </div>
            <main className="flex flex-1 flex-col gap-5 p-4 sm:p-6 lg:px-7 lg:py-6">
              <AdminTopBar />
              <Outlet />
            </main>
          </div>
        </div>
      </ModuleChromeProvider>
    </AdminNotificationsProvider>
  )
}
