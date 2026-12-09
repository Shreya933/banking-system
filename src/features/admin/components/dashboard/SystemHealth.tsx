import { Bell, CheckCircle2, Database, HardDrive, WalletCards } from 'lucide-react'
import { systemHealth } from '@/features/admin/data/dashboardData'

const iconMap = {
  database: Database,
  gateway: WalletCards,
  bell: Bell,
  backup: HardDrive,
} as const

export function SystemHealth() {
  return (
    <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#142544]">System Health</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#16A36A] ring-1 ring-emerald-100">
          <CheckCircle2 className="h-3.5 w-3.5" />
          All Systems Operational
        </span>
      </div>

      <div className="space-y-3">
        {systemHealth.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap]
          return (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-3.5 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#1677F2] shadow-sm">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium text-[#142544]">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#16A36A]" />
                <span className="text-sm font-semibold text-[#16A36A]">{item.status}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
