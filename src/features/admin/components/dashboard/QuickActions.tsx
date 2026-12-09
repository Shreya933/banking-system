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
    <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
      <h2 className="mb-4 text-lg font-bold text-[#142544]">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = iconMap[action.icon]
          return (
            <Link
              key={action.id}
              to={action.path}
              className="flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl bg-[#EEF5FF] px-3 py-4 text-center transition hover:bg-[#E0EDFF] hover:shadow-sm"
            >
              <Icon className="h-5 w-5 text-[#1677F2]" />
              <span className="text-xs font-semibold text-[#142544]">{action.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
