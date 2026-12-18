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
    <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
      {kpiCards.map((card) => {
        const Icon = icons[card.id as keyof typeof icons]
        return (
          <article
            key={card.id}
            className="flex flex-col gap-gutter-md rounded-lg border border-transparent bg-admin-surface-lowest p-gutter-lg"
          >
            <header className="flex items-start justify-between">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-md"
                style={{ backgroundColor: card.iconBg, color: card.iconColor }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <Sparkline data={card.sparkData} color={card.sparkColor} />
            </header>
            <div>
              <p className="text-headline-lg text-admin-on-surface tabular-nums">{card.value}</p>
              <div className="mt-gutter-sm flex items-center justify-between gap-2">
                <p className="text-body-sm text-admin-on-surface-variant">{card.label}</p>
                <span className="inline-flex items-center gap-1 rounded-sm bg-admin-positive px-gutter-sm py-0.5 text-label-sm text-admin-on-positive">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {card.growth}
                </span>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
