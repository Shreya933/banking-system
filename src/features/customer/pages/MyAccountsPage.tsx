import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAuth } from '@/features/auth/context/AuthContext'
import { accounts } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

export function MyAccountsPage() {
  const { user } = useAuth()
  const mine = accounts.filter((account) => account.customerId === user?.customerId)
  const [selectedId, setSelectedId] = useState(mine[0]?.id ?? null)
  const selected = mine.find((account) => account.id === selectedId)

  return (
    <div>
      <PageHeader title="My Accounts" subtitle="Your accounts with the linked participating bank." />
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-3">
          {mine.map((account) => (
            <button
              key={account.id}
              type="button"
              onClick={() => setSelectedId(account.id)}
              className={`w-full rounded-2xl border px-4 py-4 text-left ${
                selectedId === account.id ? 'border-[#1677F2] bg-[#F5F9FF]' : 'border-[#E8EEF7] bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{account.type} Account</p>
                  <p className="mt-1 text-sm text-[#64748B]">{account.maskedNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{formatCurrencyINR(account.balance)}</p>
                  <StatusBadge label={account.status} tone="success" />
                </div>
              </div>
            </button>
          ))}
        </div>
        <ModuleCard>
          <h2 className="mb-3 text-lg font-bold">Account Details</h2>
          {selected ? (
            <div className="space-y-2 text-sm">
              <p>Account ID: {selected.id}</p>
              <p>Number: {selected.maskedNumber}</p>
              <p>Type: {selected.type}</p>
              <p>Bank: {selected.bankName}</p>
              <p>Branch: {selected.branch}</p>
              <p>Opened: {selected.openedOn}</p>
              <p>Balance: {formatCurrencyINR(selected.balance)}</p>
              <StatusBadge label={selected.status} tone="success" />
            </div>
          ) : (
            <p className="text-sm text-[#94A3B8]">Select an account.</p>
          )}
        </ModuleCard>
      </div>
    </div>
  )
}
