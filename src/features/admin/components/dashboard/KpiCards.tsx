import { CreditCard, IndianRupee, Landmark, TrendingUp, Users } from 'lucide-react'
import { kpiCards } from '@/features/admin/data/dashboardData'
import { Sparkline } from './Sparkline'

const icons = {
  customers: Users,
  branches: Landmark,
  transactions: CreditCard,
  balance: IndianRupee,
} as const

export function KpiCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpiCards.map((card) => {
        const Icon = icons[card.id as keyof typeof icons]
        return (
          <div
            key={card.id}
            className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]"
          >
            <div className="flex items-start justify-between">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{ backgroundColor: card.iconBg, color: card.iconColor }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <Sparkline data={card.sparkData} color={card.sparkColor} />
            </div>
            <p className="mt-4 text-[28px] leading-none font-bold tracking-tight text-[#142544]">
              {card.value}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#64748B]">{card.label}</p>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#16A36A]">
                <TrendingUp className="h-3.5 w-3.5" />
                {card.growth}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
