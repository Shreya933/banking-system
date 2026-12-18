import { Link } from 'react-router-dom'
import {
  BarChart3,
  HandCoins,
  Landmark,
  ArrowLeftRight,
  Settings,
  UserPlus,
} from 'lucide-react'
import { quickActions } from '@/features/admin/data/dashboardData'

const iconMap = {
  user: UserPlus,
  branch: Landmark,
  reports: BarChart3,
  loans: HandCoins,
  tx: ArrowLeftRight,
  settings: Settings,
} as const

export function QuickActions() {
  return (
    <article className="rounded-lg border border-transparent bg-admin-surface-lowest p-gutter-lg">
      <h2 className="mb-gutter-md text-headline-md text-admin-on-surface">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = iconMap[action.icon]
          return (
            <Link
              key={action.id}
              to={action.path}
              className="flex min-h-[92px] flex-col items-center justify-center gap-gutter-sm rounded-lg bg-admin-surface-low px-gutter-md py-gutter-md text-center transition-colors duration-150 hover:bg-admin-secondary-container"
            >
              <Icon className="h-5 w-5 text-admin-primary-container" />
              <span className="text-label-md font-semibold text-admin-on-surface">{action.label}</span>
            </Link>
          )
        })}
      </div>
    </article>
  )
}
