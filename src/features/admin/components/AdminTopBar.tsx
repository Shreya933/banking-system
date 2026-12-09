import { useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { NotificationBell } from '@/features/admin/components/NotificationBell'
import { ADMIN_SIDEBAR_NAV } from '@/features/admin/config/sidebarNav'

export function AdminTopBar() {
  const { pathname } = useLocation()
  const isDashboard = pathname.endsWith('/dashboard') || pathname === '/admin'
  const current = ADMIN_SIDEBAR_NAV.find((item) => pathname.startsWith(item.path))
  const today = format(new Date(), 'MMM d, yyyy')

  if (isDashboard) return null

  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#E8EEF7] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] shadow-sm">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        Live admin workspace
        {current ? <span className="text-[#94A3B8]">· {current.label}</span> : null}
      </div>

      <div className="flex items-center gap-3 self-start sm:self-auto">
        <NotificationBell />
        <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E8EEF7] bg-white px-3.5 text-sm font-medium text-[#142544] shadow-sm">
          <CalendarDays className="h-4 w-4 text-[#64748B]" />
          <span>{today}</span>
        </div>
      </div>
    </div>
  )
}
