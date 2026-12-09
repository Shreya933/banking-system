import { CalendarDays, ChevronDown } from 'lucide-react'
import { format } from 'date-fns'
import { NotificationBell } from '@/features/admin/components/NotificationBell'

export function DashboardHeader() {
  const today = format(new Date(), 'MMM d, yyyy')

  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#142544]">
          Welcome Back, System Administrator!
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Here&apos;s an overview of your bank&apos;s operations
        </p>
      </div>

      <div className="flex items-center gap-3 self-start">
        <NotificationBell />

        <button
          type="button"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E8EEF7] bg-white px-3.5 text-sm font-medium text-[#142544] shadow-sm"
        >
          <CalendarDays className="h-4 w-4 text-[#64748B]" />
          <span>{today}</span>
          <ChevronDown className="h-4 w-4 text-[#94A3B8]" />
        </button>
      </div>
    </div>
  )
}
