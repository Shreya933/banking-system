import { useState } from 'react'
import { Ban, Unlock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAuth } from '@/features/auth/context/AuthContext'
import { cards as seed } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

export function CustomerCardsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState(seed.filter((card) => card.customerId === user?.customerId))
  const [spendingLimits, setSpendingLimits] = useState<Record<string, number>>(() =>
    Object.fromEntries(seed.filter((card) => card.customerId === user?.customerId).map((card) => [card.id, card.limit ?? 50000])),
  )

  return (
    <div>
      <PageHeader
        title="Cards"
        subtitle="Masked card view only. Full PAN and CVV are never shown."
        actions={
          <button type="button" className="rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white" onClick={() => window.alert('Card application submitted (demo).')}>
            Apply for Card
          </button>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((card) => (
          <ModuleCard key={card.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-[#64748B]">{card.type} Card · {card.network}</p>
                <p className="mt-2 text-xl font-bold tracking-widest">•••• •••• •••• {card.last4}</p>
                <p className="mt-2 text-sm text-[#64748B]">Expiry {card.expiry}</p>
                {card.limit ? <p className="mt-1 text-sm">Limit {formatCurrencyINR(card.limit)}</p> : null}
              </div>
              <StatusBadge label={card.status} tone={card.status === 'Active' ? 'success' : 'danger'} />
            </div>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E8EEF7] px-3 py-2 text-sm font-semibold"
              onClick={() => setItems((prev) => prev.map((item) => item.id === card.id ? { ...item, status: item.status === 'Blocked' ? 'Active' : 'Blocked' } : item))}
            >
              {card.status === 'Blocked' ? (<><Unlock className="h-4 w-4" /> Unblock</>) : (<><Ban className="h-4 w-4" /> Block</>)}
            </button>
            <label className="mt-4 block text-sm text-[#64748B]">
              Spending limit: {formatCurrencyINR(spendingLimits[card.id])}
              <input
                type="range"
                min="10000"
                max={card.limit ?? 200000}
                step="5000"
                value={spendingLimits[card.id]}
                onChange={(event) =>
                  setSpendingLimits((current) => ({
                    ...current,
                    [card.id]: Number(event.target.value),
                  }))
                }
                className="mt-2 w-full accent-[#1677F2]"
              />
            </label>
          </ModuleCard>
        ))}
      </div>
    </div>
  )
}
