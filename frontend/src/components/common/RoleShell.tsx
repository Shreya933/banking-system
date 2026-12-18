import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { classNames } from '@/utils/format'

export interface RoleNavItem {
  label: string
  path: string
  icon: LucideIcon
}

interface RoleShellProps {
  title: string
  subtitle: string
  initials: string
  navItems: RoleNavItem[]
  mobileLabel: string
}

export function RoleShell({
  title,
  subtitle,
  initials,
  navItems,
  mobileLabel,
}: RoleShellProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebar = (
    <aside className="flex h-full w-[260px] flex-col bg-[#142544] text-white">
      <div className="flex items-center gap-3 px-5 pt-6 pb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1E3A5F] text-sm font-bold tracking-wide text-white ring-2 ring-[#2A4A73]">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-white">{title}</p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#22C55E]" />
            <span className="truncate text-xs text-[#94A3B8]">{subtitle}</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                classNames(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-[#1677F2] text-white shadow-[0_8px_16px_rgba(22,119,242,0.28)]'
                    : 'text-[#CBD5E1] hover:bg-[#1A3054] hover:text-white',
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
              <span className="leading-tight">{item.label}</span>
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

  return (
    <div className="flex min-h-screen bg-[#F4F7FC]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[260px]">{sidebar}</div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 h-full w-[260px] shadow-2xl">{sidebar}</div>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-[260px]">
        <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#E8EEF7] bg-[#F4F7FC]/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-[#E8EEF7] bg-white p-2 text-[#142544]"
            aria-label="Open sidebar"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-sm font-semibold text-[#142544]">{mobileLabel}</span>
        </div>
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
