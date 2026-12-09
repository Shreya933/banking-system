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

  return (
    <aside className="flex h-full w-[260px] flex-col bg-[#142544] text-white">
      <div className="flex items-center gap-3 px-5 pt-6 pb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1E3A5F] text-sm font-bold tracking-wide text-white ring-2 ring-[#2A4A73]">
          {user?.avatarInitials ?? 'SA'}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-white">System Admin</p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#22C55E]" />
            <span className="truncate text-xs text-[#94A3B8]">Super Administrator</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {ADMIN_SIDEBAR_NAV.map((item) => {
          const Icon = item.icon
          const showBadge = item.path === '/admin/notifications' && unreadCount > 0
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                classNames(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all',
                  isActive
                    ? 'bg-[#1677F2] text-white shadow-[0_8px_16px_rgba(22,119,242,0.28)]'
                    : 'text-[#CBD5E1] hover:bg-[#1A3054] hover:text-white',
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
              <span className="flex-1 leading-tight">{item.label}</span>
              {showBadge ? (
                <span className="rounded-full bg-[#EF4444] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : null}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 px-3 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-[#CBD5E1] transition-colors hover:bg-[#1A3054] hover:text-white"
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
      <div className="flex min-h-screen bg-[#F4F7FC]">
        <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[260px]">
          <AdminSidebarNav />
        </div>

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              aria-label="Close sidebar overlay"
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-50 h-full w-[260px] shadow-2xl">
              <AdminSidebarNav onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        ) : null}

        <div className="flex min-h-screen flex-1 flex-col lg:pl-[260px]">
          <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#E8EEF7] bg-[#F4F7FC]/90 px-4 py-3 backdrop-blur lg:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[#E8EEF7] bg-white p-2 text-[#142544]"
                aria-label="Open sidebar"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <span className="text-sm font-semibold text-[#142544]">CBMS Admin</span>
            </div>
            <NotificationBell />
          </div>
          <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
            <AdminTopBar />
            <Outlet />
          </main>
        </div>
      </div>
    </AdminNotificationsProvider>
  )
}
