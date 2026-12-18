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
    <article className="rounded-lg border border-transparent bg-admin-surface-lowest p-gutter-lg">
      <div className="mb-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
        <h2 className="text-headline-md text-admin-on-surface">System Health</h2>
        <span className="inline-flex items-center gap-1.5 rounded-sm bg-admin-positive px-gutter-sm py-1 text-label-sm text-admin-on-positive">
          <CheckCircle2 className="h-3.5 w-3.5" />
          All Systems Operational
        </span>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        {systemHealth.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap]
          return (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-md bg-admin-surface-low px-gutter-md py-gutter-md"
            >
              <div className="flex items-center gap-gutter-md">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-admin-surface-lowest text-admin-primary-container">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-body-md font-medium text-admin-on-surface">{item.label}</span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="h-2 w-2 rounded-full bg-admin-on-positive" />
                <span className="text-body-md font-semibold text-admin-on-positive">{item.status}</span>
              </div>
            </div>
          )
        })}
      </div>
    </article>
  )
}
