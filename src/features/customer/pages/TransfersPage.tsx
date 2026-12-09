import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAuth } from '@/features/auth/context/AuthContext'
import { accounts, beneficiaries } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

type Mode = 'own' | 'within' | 'other'

export function TransfersPage() {
  const { user } = useAuth()
  const mine = accounts.filter((account) => account.customerId === user?.customerId)
  const bens = beneficiaries.filter((item) => item.customerId === user?.customerId)
  const [mode, setMode] = useState<Mode>('own')
  const [amount, setAmount] = useState('1000')
  const [remarks, setRemarks] = useState('')
  const [fromId, setFromId] = useState(mine[0]?.id ?? '')
  const [toValue, setToValue] = useState(mine[1]?.id ?? bens[0]?.id ?? '')
  const [confirmed, setConfirmed] = useState(false)
  const [history, setHistory] = useState(
    [] as Array<{ id: string; mode: string; amount: number; status: string; remarks: string }>,
  )

  const submit = () => {
    const value = Number(amount)
    if (!fromId || !toValue || !value || value <= 0) return
    setConfirmed(true)
    setHistory((prev) => [
      {
        id: `FT-DEMO-${Date.now()}`,
        mode,
        amount: value,
        status: 'Success',
        remarks: remarks || 'Demo transfer',
      },
      ...prev,
    ])
  }

  return (
    <div>
      <PageHeader
        title="Transfers"
        subtitle="Demonstration transfers only. No real funds are moved."
      />
      {confirmed ? (
        <ModuleCard className="mb-5">
          <h2 className="text-lg font-bold text-[#16A36A]">Transfer confirmed (demo)</h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Your request was recorded locally for demonstration. No banking core was contacted.
          </p>
          <button
            type="button"
            className="mt-4 rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white"
            onClick={() => setConfirmed(false)}
          >
            Make another transfer
          </button>
        </ModuleCard>
      ) : (
        <ModuleCard className="mb-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {(
              [
                ['own', 'Own Account'],
                ['within', 'Within Bank'],
                ['other', 'Other Bank'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                  mode === key ? 'bg-[#1677F2] text-white' : 'border border-[#E8EEF7] bg-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1.5 block">From Account</span>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5"
              >
                {mine.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.type} · {account.maskedNumber}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block">To</span>
              <select
                value={toValue}
                onChange={(e) => setToValue(e.target.value)}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5"
              >
                {mode === 'own'
                  ? mine
                      .filter((account) => account.id !== fromId)
                      .map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.type} · {account.maskedNumber}
                        </option>
                      ))
                  : bens.map((ben) => (
                      <option key={ben.id} value={ben.id}>
                        {ben.name} · {ben.accountMasked} · {ben.bankName}
                      </option>
                    ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block">Amount</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block">Remarks</span>
              <input
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={submit}
            className="mt-4 rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Confirm Transfer
          </button>
        </ModuleCard>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-3 text-lg font-bold">Beneficiaries</h2>
          <div className="space-y-2 text-sm">
            {bens.map((ben) => (
              <div key={ben.id} className="rounded-xl border border-[#E8EEF7] px-3 py-3">
                <p className="font-semibold">{ben.name}</p>
                <p className="text-[#64748B]">
                  {ben.accountMasked} · {ben.bankName} · {ben.ifsc}
                </p>
              </div>
            ))}
          </div>
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-3 text-lg font-bold">Transfer History</h2>
          {history.length === 0 ? (
            <p className="text-sm text-[#94A3B8]">No demo transfers yet.</p>
          ) : (
            <div className="space-y-2">
              {history.map((item) => (
                <div key={item.id} className="rounded-xl border border-[#E8EEF7] px-3 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{item.id}</p>
                    <StatusBadge label={item.status} tone="success" />
                  </div>
                  <p className="mt-1 text-[#64748B]">
                    {item.mode} · {formatCurrencyINR(item.amount)} · {item.remarks}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ModuleCard>
      </div>
    </div>
  )
}
